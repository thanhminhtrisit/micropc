import { orderApi } from '../api/orderApi'
import { paymentApi } from '../api/paymentApi'
import type {
    CheckoutInput,
    CheckoutResult,
    PaymentTypeBackend,
    UnifiedCheckoutRequest,
} from '../../../shared/types/CheckoutType'

// ========================
// MAP PAYMENT TYPE
// ========================

const mapPaymentType = (
    paymentType: CheckoutInput['paymentType'],
    vnpayMode: CheckoutInput['vnpayMode'],
    installmentPlan: CheckoutInput['installmentPlan']
): PaymentTypeBackend => {
    if (paymentType === 'cod' || paymentType === 'bank-transfer') {
        return 'ONE_TIME'
    }

    if (paymentType === 'vnpay') {
        if (vnpayMode === 'one-time') return 'ONE_TIME'

        if (installmentPlan === '3') return 'INSTALLMENT_3M'
        if (installmentPlan === '6') return 'INSTALLMENT_6M'
        if (installmentPlan === '12') return 'INSTALLMENT_12M'
    }

    return 'ONE_TIME'
}

// ========================
// MAIN CHECKOUT FLOW
// ========================

export const checkout = async (input: CheckoutInput): Promise<CheckoutResult> => {
    try {
        const paymentTypeMapped = mapPaymentType(
            input.paymentType,
            input.vnpayMode,
            input.installmentPlan
        )

        const payload: UnifiedCheckoutRequest = {
            promotionId: input.promotionId,
            shippingFee: input.shippingFee,
            taxTotal: 0,
            paymentType: paymentTypeMapped,
            customerName: input.customerName,
            customerPhone: input.customerPhone,
            shippingAddress: input.shippingAddress
        }

        const res = await orderApi.checkout(payload)
        const resData = await res.json()

        if (!res.ok) {
            throw new Error(resData.message || resData.error || 'Checkout failed with status ' + res.status)
        }

        const data = resData.data ?? resData

        if (input.paymentType === 'cod') {
            return {
                type: 'COD',
                orderId: data.orderId,
                orderNumber: data.orderNumber
            }
        }

        if (input.paymentType === 'bank-transfer') {
            return {
                type: 'BANK_TRANSFER',
                orderId: data.orderId,
                orderNumber: data.orderNumber
            }
        }

        // VNPay
        if (data.vnpUrl) {
           return {
               type: 'VNPAY',
               paymentUrl: data.vnpUrl
           }
        }

        throw new Error('ORDER_CREATED_BUT_PAYMENT_FAILED:' + data.orderId)

    } catch (error) {
        console.error('Checkout error:', error)
        throw error
    }
}

// ========================
// VNPAY RETURN VERIFY
// ========================

export interface VnPayReturnResult {
    checksumValid: boolean
    vnp_TxnRef: string
    vnp_ResponseCode: string
    params: Record<string, string>
}

export const verifyVnPayReturn = async (queryString: string): Promise<VnPayReturnResult> => {
    const res = await paymentApi.vnpayReturn(queryString)
    const data = await res.json()
    return data.data ?? data
}
