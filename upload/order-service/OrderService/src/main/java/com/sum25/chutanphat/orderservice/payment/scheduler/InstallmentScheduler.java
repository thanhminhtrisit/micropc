package com.sum25.chutanphat.orderservice.payment.scheduler;

import com.sum25.chutanphat.orderservice.payment.entity.ScheduleStatus;
import com.sum25.chutanphat.orderservice.payment.repository.PaymentScheduleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class InstallmentScheduler {

    private static final Logger log = LoggerFactory.getLogger(InstallmentScheduler.class);
    private final PaymentScheduleRepository scheduleRepository;

    public InstallmentScheduler(PaymentScheduleRepository scheduleRepository) {
        this.scheduleRepository = scheduleRepository;
    }

    /**
     * Mock cron: identifies installments due in the next 7 days.
     * Replace with real collection logic (send reminders, trigger auto-debit, etc).
     */
    @Scheduled(cron = "0 0 9 * * *", zone = "Asia/Ho_Chi_Minh")
    public void findUpcomingInstallments() {
        LocalDate today = LocalDate.now();
        LocalDate to = today.plusDays(7);

        var rows = scheduleRepository.findByStatusInAndDueDateBetween(
                List.of(ScheduleStatus.PENDING, ScheduleStatus.DUE),
                today,
                to
        );

        if (!rows.isEmpty()) {
            log.info("Upcoming installments in next 7 days: {}", rows.size());
        }
    }
}

