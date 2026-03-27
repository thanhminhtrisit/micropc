package com.sum25.chutanphat.orderservice.payment.repository;

import com.sum25.chutanphat.orderservice.payment.entity.PaymentSchedule;
import com.sum25.chutanphat.orderservice.payment.entity.ScheduleStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface PaymentScheduleRepository extends JpaRepository<PaymentSchedule, Long> {
    List<PaymentSchedule> findByStatusInAndDueDateBetween(List<ScheduleStatus> statuses, LocalDate from, LocalDate to);
}

