// ========================
// FRONTEND TYPES
// ========================

export type PaymentType = 'bank-transfer' | 'vnpay' | 'cod'

export type VnpayMode = 'one-time' | 'installment'

export type InstallmentPlan = '3' | '6' | '12' | null

// ========================
// BACKEND PAYMENT TYPE
// ========================

export type PaymentTypeBackend =
    | 'ONE_TIME'
    | 'INSTALLMENT_3M'
    | 'INSTALLMENT_6M'
    | 'INSTALLMENT_12M'

export interface InstallmentPlanConfig {
    id: string
    name: string
    provider: string
    term: number
    interestRate: number
    isActive: boolean
    createdAt: string
    updatedAt: string
}

// ========================
// ORDER REQUEST
// ========================

export interface OrderItem {
    productId: number
    quantity: number
}

export interface OrderRequest {
    userId: number
    items: OrderItem[]
    address: string
}

// ========================
// ORDER RESPONSE
// ========================

export interface OrderResponse {
    id: number
    totalAmount: number
    status: string
}

export interface OrderHistoryResponse {
    id: number
    orderNumber: string
    userId: string
    status: string
    subtotal: number
    discountTotal: number
    shippingFee: number
    taxTotal: number
    grandTotal: number
    customerName: string
    customerPhone: string
    shippingAddress: string
    promotionId: number | null
    totalItems: number
    createdAt: string
    updatedAt: string
    paymentMethod?: string
    installmentTerm?: number | null
    installmentBank?: string | null
    installmentFee?: number | null
    monthlyPayment?: number | null
}

// ========================
// PAYMENT REQUEST
// ========================

export interface PaymentRequest {
    orderId: number
    paymentType: PaymentTypeBackend
}

// ========================
// PAYMENT RESPONSE
// ========================

export interface PaymentResponse {
    paymentUrl: string
}

// ========================
// CHECKOUT INPUT & UNIFIED APIs
// ========================

export interface UnifiedCheckoutRequest {
    promotionId: number | null
    shippingFee: number
    taxTotal: number
    paymentType: PaymentTypeBackend
    customerName: string
    customerPhone: string
    shippingAddress: string
}

export interface UnifiedCheckoutResponse {
    orderId: number
    orderNumber: string
    grandTotal: number
    vnpUrl: string | null
}

export interface CheckoutInput {
    customerName: string
    customerPhone: string
    shippingAddress: string
    promotionId: number | null
    shippingFee: number
    paymentType: PaymentType
    vnpayMode: VnpayMode
    installmentPlan: InstallmentPlan
}

// ========================
// CHECKOUT RESULT
// ========================

export type CheckoutResult =
    | { type: 'COD', orderId: number, orderNumber: string }
    | { type: 'BANK_TRANSFER', orderId: number, orderNumber: string }
    | { type: 'VNPAY', paymentUrl: string }

// ========================
// INSTALLMENT SCHEDULE
// ========================

export interface PaymentSchedule {
    id: number
    amount: number
    dueDate: string
    status: 'PENDING' | 'DUE' | 'PAID' | 'OVERDUE' | 'CANCELLED'
    paymentTransactionId?: number
    createdAt?: string
    updatedAt?: string
}

export interface PayScheduleResponse {
    paymentUrl: string
}