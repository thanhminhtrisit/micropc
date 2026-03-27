# Hệ Thống PC Builder: Luồng End-to-End, API & UI/UX Checkout

Tài liệu này mô tả Sơ đồ luồng toàn diện của tính năng PC Builder (bao gồm AI và cấu hình thủ công) và chi tiết API/UX cho giai đoạn Lưu & Thêm Giỏ Hàng.

---

## 1. Sơ đồ Luồng Trải nghiệm Người dùng (End-to-End Flow)

```mermaid
graph TD
    Start([Khởi động tính năng Build PC]) --> Choice{Khách hàng chọn luồng?}

    %% --- LUỒNG AI ---
    Choice -->|AI Auto-Build| AI1[Nhập: Nhu cầu, Ngân sách, Yêu cầu đặc biệt]
    AI1 --> AI2[UI gửi `POST /suggest-ai` lên Gateway]
    AI2 --> AI3[[ProductService: Truy xuất Database]]
    AI3 --> AI4[[ProductService: Gọi Google Gemini API]]
    AI4 --> AI5[Dữ liệu JSON: Cấu hình + Reasoning]
    AI5 --> Review[Màn hình Preview: Xem & Tùy chỉnh Sinh ra từ AI]

    %% --- LUỒNG THỦ CÔNG ---
    Choice -->|Manual Config| M1[Mở UI hai cột: Danh sách & Sidebar]
    M1 --> M2[Bắt buộc chọn CPU đầu tiên]
    M2 --> M3[Chọn Mainboard -> RAM...]
    M3 -->|Mỗi lần thêm linh kiện| M4[UI gửi `POST /compatibility/check`]
    M4 --> M5{System: Kiểm tra xung đột}
    M5 -->|Có lỗi| M6[Cảnh báo Đỏ Sidebar, Khóa Checkout]
    M5 -->|Hợp lý| M7[Tính tổng Giá & Điện năng (W)]
    M7 --> M3
    M7 -->|Đã chọn đủ| Review

    %% --- SAU KHI REVIEW ---
    Review --> Action{Quyết định của Khách}
    Action -->|Tùy chỉnh thêm| M1
    Action -->|Lưu lại xem sau| S1[`POST /cart` - Lưu vào Profile]
    Action -->|Quyết định Mua| C1[`POST /cart` - Thêm Cả bộ rổ hàng]
    C1 --> O1((Chuyển sang Order Service xử lý))
```

---

## 2. API Specs: Quản lý Cấu hình & Giỏ Hàng

Dựa trên code thực tế của `PcBuildController` và `PcBuildCartRequest`.

### 2.1 API Lưu Cấu Hình / Thêm Giỏ Hàng 
Dùng chung 1 API khi user ấn "Lưu cấu hình" hoặc "Thêm vào giỏ".

- **Endpoint:** `POST /api/v1/pc-builds/cart`
- **Headers:** 
  - `X-User-Id`: ID của user (mặc định: `"guest"` nếu khách vãng lai).
- **Request Body (JSON):**
```json
{
  "pcTypeId": "type-gaming-123",  
  "name": "PC Black Myth Wukong Khủng", 
  "description": "Build theo gợi ý của AI Flash",
  "selectedVariants": [
    {
      "pcTypeSlotId": "slot-cpu-01", 
      "productVariantId": "69bf7cc7e2e36ae88eea6916",
      "quantity": 1
    },
    {
      "pcTypeSlotId": "slot-vga-02",
      "productVariantId": "69bf7cf9e2e36ae88eea6cbd",
      "quantity": 1
    }
  ]
}
```
- **Response (200 OK):** Trả về `PcBuild` object.
```json
{
  "success": true,
  "message": "Build added to cart successfully",
  "data": {
    "id": "build-89A5F",
    "userId": "user-uuid-123",
    "pcTypeId": "type-gaming-123",
    "name": "PC Black Myth Wukong Khủng",
    "status": "PENDING", 
    "totalEstimated": 35000000
  }
}
```

### 2.2 API Lấy Danh Sách Máy Khách Đã Lắp (Lịch sử)
- **Endpoint:** `GET /api/v1/pc-builds` 
- **Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "build-89A5F",
      "name": "PC Black Myth Wukong Khủng",
      "status": "PENDING",
      "totalEstimated": 35000000
    }
  ]
}
```

### 2.3 API Chi Tiết Một Bộ PC Đã Build
- **Endpoint:** `GET /api/v1/pc-builds/{id}`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "build-89A5F",
    "name": "PC Black Myth Wukong Khủng",
    "totalEstimated": 35000000,
    "status": "PENDING",
    "selectedVariants": [ /*... chi tiết linh kiện ...*/ ]
  }
}
```

---

## 3. Gợi ý Thiết kế Dàn trang (UI/UX) cho tính năng Save & Cart

### 3.1 Màn hình Mua Hàng & Review (Sau khi AI gen)
- Màn hình chia làm 2 khu vực:
  1. **Danh sách Linh kiện (Trái):** Các Card nằm dọc, chứa hình ảnh VGA/CPU, nút xóa hoặc thay linh kiện.
  2. **Thanh Toán (Phải - Sticky):** Luôn bám lề phải. Hiển thị Lời khuyên của AI, Cấu hình điện năng và Nút Mua.
- Nút bấm `Call To Action`:
  - 📝 **Nút phụ (Vạch kẻ/Outline): "Lưu Cấu Hình"**. Bấm vào sẽ bật Popup nhập tên bộ PC -> Gọi API POST `/cart`.
  - 🛒 **Nút chính (Màu rực rỡ/Solid): "Thêm vào Giỏ / Mua Ngay"**. Bấm vào sẽ tự động gán tên mặc định và chuyển hướng sang trang thanh toán của `Order Service`.

### 3.2 Màn hình Lịch sử (Trong Profile User)
- Cung cấp Tab mới trong màn User tên là **"Cấu hình Của Tôi"**.
- Render các bản Build dưới dạng Box/Thẻ ngang. Mỗi thẻ hiển thị Giá, Trạng thái lắp ráp, Tên PC.
- Cung cấp 1 nút **"Mua lại cấu hình này"** (Bắn trực tiếp data vào giỏ hàng tiếp).

### 3.3 Màn hình Giỏ Hàng (Cart Detail)
- **Quan trọng:** Không được phá mảng 8 món linh kiện rời ra trong giỏ hàng và nhập nhằng với sản phẩm khách tự mua lẻ. 
- Hãy gộp chung lại dưới 1 Box tên là: **"PC Build: [Tên Bộ PC]"** - Kèm duy nhất 1 mức giá tổng (Ví dụ: 35,000,000đ).
- Cung cấp tính năng Dropdown (Mũi tên chĩa xuống) dưới chiếc PC đó để xem các linh kiện thành phần cấu tạo bên trong. Việc này tối ưu trải nghiệm chốt đơn thay vì User phải kéo chuột xem từng món ốc vít.
