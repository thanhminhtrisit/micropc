package com.sum25.chutanphat.orderservice.payment.service;

import com.sum25.chutanphat.orderservice.payment.dto.CreatePaymentRequest;
import com.sum25.chutanphat.orderservice.payment.dto.CreatePaymentResponse;
import com.sum25.chutanphat.orderservice.payment.entity.*;
import com.sum25.chutanphat.orderservice.payment.repository.PaymentScheduleRepository;
import com.sum25.chutanphat.orderservice.payment.repository.PaymentTransactionRepository;
import com.sum25.chutanphat.orderservice.repository.OrderRepository;
import com.sum25.chutanphat.orderservice.entity.Order;
import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import com.sum25.chutanphat.orderservice.payment.repository.SubscriptionRepository;
import com.sum25.chutanphat.orderservice.payment.vnpay.VnPaySigner;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service
public class PaymentService {

    private final PaymentTransactionRepository txRepo;
    private final SubscriptionRepository subscriptionRepo;
    private final PaymentScheduleRepository scheduleRepo;
    private final PlanCalculator planCalculator;
    private final VnPayUrlService vnPayUrlService;
    private final OrderRepository orderRepository;

    public PaymentService(
            PaymentTransactionRepository txRepo,
            SubscriptionRepository subscriptionRepo,
            PaymentScheduleRepository scheduleRepo,
            PlanCalculator planCalculator,
            VnPayUrlService vnPayUrlService,
            OrderRepository orderRepository
    ) {
        this.txRepo = txRepo;
        this.subscriptionRepo = subscriptionRepo;
        this.scheduleRepo = scheduleRepo;
        this.planCalculator = planCalculator;
        this.vnPayUrlService = vnPayUrlService;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public CreatePaymentResponse create(CreatePaymentRequest req, HttpServletRequest servletRequest) {
        if (req == null) throw new IllegalArgumentException("request is required");
        if (req.orderId() == null) throw new IllegalArgumentException("orderId is required");
        if (req.paymentType() == null) throw new IllegalArgumentException("paymentType is required");

        Order order = orderRepository.findById(req.orderId())
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        if (order.getStatus() == OrderStatus.PAID) {
            throw new IllegalStateException("Order already paid");
        }
        if (order.getPaymentTransaction() != null &&
                order.getPaymentTransaction().getStatus() == TransactionStatus.PAID) {
            throw new IllegalStateException("Order already has successful payment");
        }

        BigDecimal base = order.getGrandTotal().setScale(2, RoundingMode.HALF_UP);
        BigDecimal rate = planCalculator.interestRate(req.paymentType());
        BigDecimal total = planCalculator.totalAmount(base, req.paymentType());

        String txnRef = UUID.randomUUID().toString().replace("-", "");
        String vnpAmountRaw = vnPayUrlService.toVnpAmountRaw(total);

        PaymentTransaction tx = new PaymentTransaction();
        tx.setOrder(order);
        tx.setPaymentType(req.paymentType());
        tx.setBaseAmount(base);
        tx.setInterestRate(rate);
        tx.setTotalAmount(total);
        tx.setVnpAmount(vnpAmountRaw);
        tx.setVnpTxnRef(txnRef);
        tx.setStatus(TransactionStatus.PENDING);
        tx = txRepo.save(tx);

        order.setPaymentTransaction(tx);

        String url = vnPayUrlService.buildPaymentUrl(tx, servletRequest);
        return new CreatePaymentResponse(tx.getId(), tx.getVnpTxnRef(), tx.getTotalAmount(), url);
    }

    /**
     * Called after VNPay IPN confirms PAID. Idempotent: schedule created only once.
     */
    @Transactional
    public void markPaidAndInitScheduleIfNeeded(PaymentTransaction tx) {
        if (tx.getStatus() == TransactionStatus.PAID) return;

        tx.setStatus(TransactionStatus.PAID);
        txRepo.save(tx);

        Order order = tx.getOrder();
        if (order.getStatus() != OrderStatus.PAID) {
            order.setStatus(OrderStatus.PAID);
            orderRepository.save(order);
        }

        Integer months = planCalculator.totalMonthsOrNull(tx.getPaymentType());
        if (months == null) return; // ONE_TIME => no subscription/schedule

        // Create subscription 1:1 with tx (unique index)
        Subscription sub = new Subscription();
        sub.setPaymentTransaction(tx);
        sub.setTotalMonths(months);
        sub.setInterestRate(tx.getInterestRate());
        sub = subscriptionRepo.save(sub);

        // Simple equal split across months (business can change later)
        BigDecimal monthly = tx.getTotalAmount()
                .divide(new BigDecimal(months), 2, RoundingMode.HALF_UP);

        LocalDate firstDue = LocalDate.now().plusMonths(1);
        List<PaymentSchedule> rows = new ArrayList<>(months);
        for (int m = 1; m <= months; m++) {
            PaymentSchedule row = new PaymentSchedule();
            row.setSubscription(sub);
            row.setMonthNo(m);
            row.setDueDate(firstDue.plusMonths(m - 1));
            row.setAmountDue(monthly);
            row.setStatus(ScheduleStatus.PENDING);
            rows.add(row);
        }
        scheduleRepo.saveAll(rows);
    }
}

