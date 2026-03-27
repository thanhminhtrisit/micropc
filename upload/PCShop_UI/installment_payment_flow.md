# Luồng Thanh Toán (Payment Flows - VNPAY)

Tài liệu này mô tả chi tiết hai luồng thanh toán chính trong hệ thống thông qua API Checkout. Hệ thống **hiện tại chỉ tích hợp cổng VNPAY** cho cả hai hình thức:
1. **Thanh toán thông thường (Full Payment / ONE_TIME)**
2. **Thanh toán trả góp (Installment Payment)**

---

## PHẦN A: LUỒNG THANH TOÁN THÔNG THƯỜNG (ONE_TIME)

### 1. Biểu Đồ Tuần Tự (Normal Flow)

```mermaid
sequenceDiagram
    autonumber
    actor C as Khách hàng
    participant FE as Frontend
    participant OS as Order / Checkout Service
    participant VNP as VNPAY GateWay

    C->>FE: Bấm "Thanh toán ngay" (Thanh toán VNPAY/Thẻ)
    FE->>OS: POST /api/v1/orders/checkout (paymentType: ONE_TIME)
    
    OS->>OS: Load Cart & Tạo Order (Status: PENDING)
    OS->>OS: Generate VNPAY Payment URL (vnp_Command=pay)
    OS-->>FE: Trả về CheckoutResponse (kèm vnpUrl)
    
    FE->>C: Redirect màn hình thanh toán VNPAY
    C->>VNP: Chọn ngân hàng, nhập thẻ & thanh toán
    VNP->>VNP: Trừ tiền tài khoản Khách hàng

    alt Thanh toán Thành Công
        VNP-->>FE: Redirect về trang Success của hệ thống (kèm vnp_ResponseCode=00)
        VNP->>OS: IPN Webhook Server-to-Server
        OS->>OS: Update Giao dịch & Đơn Hàng -> PAID
        FE->>C: Hiển thị "Đặt hàng thành công"
    else Thất bại / Hủy
        VNP-->>FE: Redirect về trang Fail
        VNP->>OS: IPN báo lỗi / Rollback (Hủy đơn/Khôi phục Cart)
        OS->>OS: CheckoutRollbackService hủy đơn
        FE->>C: Hiển thị "Thanh toán thất bại"
    end
```

### 2. Chi tiết API (Full Payment)

#### 2.1 API Checkout (Tạo Đơn Hàng & Khởi tạo URL Thanh Toán)
Dựa theo `CheckoutRequest` và `CheckoutResponse` có sẵn trong hệ thống:
- **Endpoint**: `POST /api/v1/orders/checkout`
- **Request Body**:
```json
{
  "promotionId": null,
  "shippingFee": 30000,
  "taxTotal": 0,
  "paymentType": "ONE_TIME",
  "customerName": "Nguyen Van A",
  "customerPhone": "0987654321",
  "shippingAddress": "123 Nguyen Hue, TP HCM"
}
```
- **Response** (HTTP 200 OK):
```json
{
  "orderId": 456,
  "orderNumber": "ORD-1A2B3C4D",
  "grandTotal": 15030000.0,
  "customerName": "Nguyen Van A",
  "customerPhone": "0987654321",
  "shippingAddress": "123 Nguyen Hue, TP HCM",
  "vnpUrl": "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=1503000000&vnp_Command=pay&vnp_CreateDate=...&vnp_ReturnUrl=...&vnp_TxnRef=...&vnp_SecureHash=..."
}
```

#### 2.2 VNPAY IPN Webhook
Cổng VNPAY sẽ gọi API này ở background để thông báo kết quả giao dịch và xử lý logic cộng/trừ/hủy tiền.
- **Endpoint**: `GET /api/v1/payments/vnpay-ipn`
- **Query Params**: Các tham số chuẩn của VNPAY (`vnp_Amount`, `vnp_ResponseCode`, v.v.)
- **Response cho VNPAY** (HTTP 200 OK): `{"RspCode": "00", "Message": "Confirm Success"}`

---

## PHẦN B: LUỒNG THANH TOÁN TRẢ GÓP (INSTALLMENT PAYMENT)

Luồng thanh toán trả góp được tích hợp trực tiếp qua kiểu thanh toán của `CheckoutRequest` dựa vào các giá trị Enum của `PaymentType` (`INSTALLMENT_3M`, `INSTALLMENT_6M`, `INSTALLMENT_12M`).

### 1. Biểu Đồ Tuần Tự (Installment Flow)

```mermaid
sequenceDiagram
    autonumber
    actor C as Khách hàng
    participant FE as Frontend
    participant PS as Product Service
    participant OS as Order / Checkout Service
    participant VNP as VNPAY GateWay

    C->>FE: Xem Giỏ hàng & Bấm "Mua Trả Góp qua VNPAY"
    FE->>PS: Báo lấy danh sách Gói Trả Góp / Tùy chọn 
    PS-->>FE: Trả về options (3M, 6M, 12M)
    
    C->>FE: Chọn Kỳ hạn 6 tháng & Bấm Đặt Hàng
    FE->>OS: POST /api/v1/orders/checkout (paymentType: INSTALLMENT_6M)
    
    OS->>OS: Load Cart & Tạo Order (Status: PENDING)
    OS->>OS: Generate VNPAY Payment URL (vnp_Command=pay, kèm config trả góp)
    OS-->>FE: Trả về CheckoutResponse (kèm vnpUrl)
    
    FE->>C: Redirect màn hình VNPAY trả góp
    C->>VNP: Cung cấp thẻ Visa/Mastercard tín dụng
    VNP->>VNP: Phong tỏa giới hạn mức tín dụng bằng tổng gốc + phí

    alt Trả góp Thành Công
        VNP-->>FE: Redirect về trang Success (vnp_ResponseCode=00)
        VNP->>OS: Gửi Webhook IPN (Server-to-Server)
        OS->>OS: Update Giao dịch & Đơn Hàng -> PAID
        FE->>C: Hiển thị "Đặt hàng trả góp thành công"
    else Thất bại / Bị Từ chối 
        VNP-->>FE: Redirect về trang Fail
        VNP->>OS: Gửi Webhook IPN thất bại
        OS->>OS: CheckoutRollbackService -> Khôi phục giỏ hàng
        FE->>C: Hiển thị "Thanh toán giao dịch trả góp thất bại"
    end
```

### 2. Chi tiết API (Installment Payment)

#### 2.1 API Lấy Danh Sách Gói Trả Góp Khả Dụng (từ Product Service)
- **Endpoint**: `GET /api/v1/installment-plans`
- **Response** (HTTP 200 OK): Trả về các gói kế hoạch để FE hiển thị tùy chọn (VD: Fundiin, VCB, Mặc định PaymentType).

#### 2.2 API Checkout Trả Góp
- **Endpoint**: `POST /api/v1/orders/checkout`
- **Request Body**: (Ví dụ trả góp 6 tháng)
```json
{
  "promotionId": null,
  "shippingFee": 0,
  "taxTotal": 0,
  "paymentType": "INSTALLMENT_6M",
  "customerName": "Nguyen Van A",
  "customerPhone": "0987654321",
  "shippingAddress": "123 Nguyen Hue, TP HCM"
}
```
*(Trong hệ thống, `PaymentType` hỗ trợ các Enum: `ONE_TIME`, `INSTALLMENT_3M`, `INSTALLMENT_6M`, `INSTALLMENT_12M`)*
- **Response** (HTTP 200 OK):
```json
{
  "orderId": 457,
  "orderNumber": "ORD-9F8E7D6C",
  "grandTotal": 15000000.0,
  "customerName": "Nguyen Van A",
  "customerPhone": "0987654321",
  "shippingAddress": "123 Nguyen Hue, TP HCM",
  "vnpUrl": "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=1500000000&vnp_Command=pay&vnp_CreateDate=...&vnp_ReturnUrl=...&vnp_TxnRef=...&vnp_SecureHash=..."
}
```

---

## PHẦN C: CƠ CHẾ THEO DÕI VÀ THU TIỀN TRẢ GÓP HÀNG THÁNG CỦA HỆ THỐNG

Đối với các giao dịch trả góp (với `PaymentType` là dạng `INSTALLMENT_XM`), ngay sau khi khách hàng thanh toán thành công kỳ đầu tiên (hoặc thanh toán phí duy trì), hệ thống tự động sinh ra hợp đồng trả góp nội bộ.

### 1. Database Entities
Backend hiện tại đã hỗ trợ logic bóc tách trả góp thông qua 2 bảng chính:
- **`Subscription`**: Lưu thông tin hợp đồng trả góp liên kết với giao dịch `PaymentTransaction` gốc, với tổng số tháng (`totalMonths`) và lãi suất (`interestRate`).
- **`PaymentSchedule`**: Hệ thống sẽ tự động chia đều số tiền cần trả `monthly = totalAmount / months` tạo thành danh sách các kỳ thanh toán nhỏ, gán `dueDate` là mỗi tháng 1 lần. Trạng thái ban đầu: `PENDING`.

### 2. Quy trình xử lý hàng tháng
- **Cronjob Nhắc nợ**: Hệ thống có `InstallmentScheduler.java` chạy mỗi 9h sáng hàng ngày để tìm kiếm các kỳ trả góp (`PaymentSchedule`) sắp đến hạn trong vòng 7 ngày tới thông qua trạng thái `PENDING` hoặc `DUE`.
- **Giao diện tra cứu (Frontend)**: Trên trang "Chi tiết Đơn Hàng" hoặc "Quản lý trả góp" ở User Portal, Frontend cần gọi API lấy danh sách `PaymentSchedule` này để vẽ ra Timeline các kỳ phải đóng, kèm hạn chót (`dueDate`).
- **Nghiệp vụ "Thanh toán từng kỳ"**: 
  - Ngày đến hạn, khách hàng bấm "Thanh toán kỳ này".
  - Frontend gọi một API khởi tạo thanh toán VNPAY dành riêng cho `scheduleId` đó.
  - VNPAY trả kết quả IPN thành công -> Cập nhật `ScheduleStatus -> PAID`.

### 3. Đề xuất bổ sung API Mở rộng
Để hoàn thiện trải nghiệm này trên UI, Backend cần có các API phục vụ quản lý kỳ hạn:
- `GET /api/v1/orders/{orderId}/schedules` -> Lấy danh sách kỳ đóng tiền để hiển thị (tháng 1, 2, 3...).
- `POST /api/v1/payments/schedules/{scheduleId}/pay` -> Sinh link VNPAY thanh toán cho 1 kỳ đơn lẻ.
