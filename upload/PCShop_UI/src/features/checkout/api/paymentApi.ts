import { api, BASE_URL } from '@/config/api';

export const paymentApi = {
  createPayment: (data: unknown) => api.post("/api/v1/payment/create", data),
  vnpayReturn: (queryString: string) => fetch(`${BASE_URL}/api/v1/payment/vnpay-return${queryString}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    }
  }),
  paySchedule: (scheduleId: string | number) => api.post(`/api/v1/payments/schedules/${scheduleId}/pay`),
  getInstallmentPlans: () => api.get("/api/v1/installment-plans"),
};
