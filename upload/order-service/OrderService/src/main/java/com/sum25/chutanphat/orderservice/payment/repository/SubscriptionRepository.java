package com.sum25.chutanphat.orderservice.payment.repository;

import com.sum25.chutanphat.orderservice.payment.entity.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
}

