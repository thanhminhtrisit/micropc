package com.sum25.chutanphat.orderservice.service.interfaces;

public interface CheckoutRollbackService {
    
    /**
     * Reverts a checkout by restoring the original cart and deleting the newly created order, order items, and payment transaction.
     * This is called when a payment fails or times out.
     * 
     * @param orderId the ID of the Order that needs to be rolled back
     */
    void rollbackOrder(Integer orderId);
}
