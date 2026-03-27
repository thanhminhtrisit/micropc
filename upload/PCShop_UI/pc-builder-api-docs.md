# Tài liệu Thiết kế API & UI/UX cho Tính năng Build PC (PC Builder)

Tài liệu này mô tả các API RESTful dành cho dịch vụ `pc-builder-service` và các gợi ý thiết kế giao diện người dùng (UI/UX) cho tính năng Build PC trên nền tảng Web.

---

## 1. Tài liệu Thiết kế API (PC Builder API Docs)

Các API này dự kiến được expose qua `api-gateway` với prefix `/api/v1/pc-builder`.

### 1.1. Khởi tạo AI Gợi ý Cấu hình (Tích hợp RAG)
Tận dụng RAG để nhận yêu cầu bằng ngôn ngữ tự nhiên (Ví dụ: "Tôi cần build PC chơi game AAA giá 20 triệu") và trả về cấu hình tối ưu.

- **Endpoint:** `POST /api/v1/pc-builder/ai/suggest`
- **Headers:** `Authorization: Bearer <token>`
- **Body (JSON):**
  ```json
  {
    "prompt": "Build PC học đồ họa 3D và thỉnh thoảng chơi Valorant, ngân sách 15-20 triệu.",
    "preferences": {
      "brand": "Intel", // Optional (Intel/AMD)
      "colorTheme": "Trắng" // Optional
    }
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "AI đã tìm thấy cấu hình phù hợp.",
    "data": {
      "buildId": "ai-generated-1234",
      "totalPrice": 18500000,
      "estimatedWattage": 450,
      "reasoning": "Dựa trên nhu cầu đồ họa 3D, hệ thống chọn Core i5-13400F và RTX 3060 12GB tích hợp VRAM lớn để tối ưu quá trình render. Nguồn 650W đảm bảo an toàn cho toàn hệ thống.",
      "components": [
        { "category": "CPU", "productId": "p-101", "name": "Intel Core i5 13400F", "price": 4500000 },
        { "category": "GPU", "productId": "p-201", "name": "Nvidia RTX 3060 12GB", "price": 7500000 },
        { "category": "RAM", "productId": "p-301", "name": "Corsair Vengeance 16GB (2x8GB) DDR4 3200MHz", "price": 1200000 }
      ]
    }
  }
  ```

### 1.2. Lấy danh sách linh kiện theo danh mục (Manual Build)
Sử dụng khi người dùng tự tay chọn từng linh kiện (có hỗ trợ filter và phân trang).

- **Endpoint:** `GET /api/v1/pc-builder/components`
- **Query Params:**
  - `category` (String): CPU, MAINBOARD, RAM, GPU, PSU, CASE, STORAGE, COOLER
  - `socket` (String): LGA1700, AM5, v.v. (dùng để lọc tính tương thích)
  - `ramType` (String): DDR4, DDR5
  - `minPrice` / `maxPrice` (Number)
  - `page`, `size` (Number)
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "content": [
        {
          "id": "p-105",
          "name": "Intel Core i7 14700K",
          "category": "CPU",
          "price": 9500000,
          "specs": {
            "socket": "LGA1700",
            "tdp": 125,
            "ramSupport": ["DDR4", "DDR5"]
          },
          "imageUrl": "https://domain.com/images/i7-14700k.png"
        }
      ],
      "page": 1,
      "totalPages": 5
    }
  }
  ```

### 1.3. Kiểm tra tình trạng tương thích (Compatibility Check)
Gửi danh sách các linh kiện đang chọn để Backend (Engine) kiểm tra xem có xung đột không.

- **Endpoint:** `POST /api/v1/pc-builder/compatibility/check`
- **Body (JSON):**
  ```json
  {
    "componentIds": ["p-101", "p-205", "p-301"]
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "isCompatible": false,
      "totalWattage": 550,
      "issues": [
        {
          "type": "ERROR",
          "message": "Mainboard B650M (socket AM5) không tương thích với CPU Core i5-13400F (socket LGA1700)."
        },
        {
          "type": "WARNING",
          "message": "Nguồn 500W có thể bị thiếu hụt khi GPU và CPU hoạt động hết công suất. Khuyến nghị cấu hình nguồn >= 650W."
        }
      ]
    }
  }
  ```

### 1.4. Lưu cấu hình (Save/Cart)
Lưu cấu hình lại vào tài khoản hoặc đẩy thẳng qua giỏ hàng. Thường giao tiếp với `order-service` hoặc `user-service`.

- **Endpoint:** `POST /api/v1/pc-builder/saved-builds`
- **Headers:** `Authorization: Bearer <token>`
- **Body (JSON):**
  ```json
  {
    "name": "My Dream PC - Gaming 2024",
    "componentIds": ["p-101", "p-205", "p-301", "p-401"],
    "action": "SAVE_TO_PROFILE" // 'SAVE_TO_PROFILE' hoặc 'ADD_TO_CART'
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Đã lưu cấu hình thành công.",
    "data": {
      "savedBuildId": "build-8899"
    }
  }
  ```

---

## 2. Gợi ý thiết kế UI/UX cho Website

Khuyến nghị chia luồng người dùng thành 2 phần rõ rệt để tối ưu hóa tỷ lệ chuyển đổi: **AI Auto-Build** (Dành cho người không rành kỹ thuật) và **Manual Configurator** (Dành cho dân chuyên).

### 2.1. Luồng 1: AI Prompt - Trợ lý Build PC (Điểm nhấn khác biệt)
- **Vị trí:** Đặt tại Banner chính của trang chủ hoặc mục riêng biệt có Icon AI nổi bật.
- **UI Elements:**
  - Ô Search Box cực lớn giống giao diện ChatGPT với Placeholder: *"Nhập nhu cầu build PC của bạn (VD: Build PC làm đồ họa tầm 25 triệu...)"*.
  - Các Chip gợi ý nhanh (Tags) bên dưới: `Sinh viên IT 15tr`, `Chơi Black Myth Wukong max setting`, `Làm đồ họa 3D render`.
- **UX Flow:**
  - `User nhập -> Enter` -> Hiển thị màn hình Loading có hiệu ứng text chạy (e.g. *"Đang phân tích ngân sách..."*, *"Đang tìm linh kiện tương thích..."*, *"Hoàn thiện cấu hình..."*).
  - Kết quả trả về là một Block chia làm 2 phần: 
    - (1) Khung chat giải thích lý do (từ trường `reasoning` của API).
    - (2) Bảng danh sách linh kiện đã được AI chọn, kèm tổng giá.
  - Cung cấp nút `Tùy chỉnh tiếp` để chuyển sang luồng Manual.

### 2.2. Luồng 2: Manual Configurator (Build thủ công chuyên sâu)
- **Layout khuyên dùng:** Layout 2 cột (Main Content bên trái - Sticky Sidebar bên phải).

#### Khu vực bên Trái (Main Content - Chọn Linh kiện)
- Liệt kê các Slot linh kiện theo trình tự lắp ráp bắt buộc nhằm giảm sai sót:
  1. **CPU:** Bắt buộc chọn đầu tiên.
  2. **Mainboard:** Tự động gọi API filter chỉ hiện các Main tương thích với CPU ở bước 1.
  3. **RAM:** Lọc theo chuẩn DDR của Mainboard.
  4. **Các thành phần khác:** VGA, SSD, Nguồn, Case, Tản nhiệt.
- Giao diện dạng List dạng Card nằm ngang. Mỗi hàng có dấu `+ Thêm linh kiện`.
- Drawer/Modal: Khi bấm thêm, một popup trượt từ phải sang (hoặc mở lồng) hiển thị danh sách sản phẩm (Gọi API 1.2), có bộ lọc phía trên cùng (Giá, Hãng, LED RGB...).

#### Khu vực bên Phải (Sticky Sidebar - Tóm tắt và Thanh toán)
- Khu vực này luôn "bám" màn hình khi người dùng cuộn.
- **Tiến trình:** Thanh Progress Bar hoặc chỉ số (Ví dụ: `5/8 linh kiện thiết yếu`).
- **Hệ thống Cảnh báo tự động (Alerts):** Cập nhật realtime sau mỗi thao tác thêm/xóa.
  - 🔴 Xung đột nghiêm trọng (Ví dụ: Sai socket). Không cho phép thanh toán.
  - 🟡 Cảnh báo phụ (Ví dụ: Nguồn hơi yếu, hoặc case nhỏ không lắp vừa VGA lớn).
  - 🟢 Tương thích hoàn toàn.
- **Tổng kết chi phí & Thông số:**
  - `Điện năng tiêu thụ ước tính: 450W -> Nên mua Nguồn ≥ 600W`
  - `Tổng tiền thành phần: 25.500.000đ`
- **Call-to-Action (CTA):**
  - **Nút Primary:** "Thêm tất cả vào Giỏ Hàng" (Sticky ở góc dưới Mobile, to rõ ở PC).
  - Nút Secondary: "Lưu cấu hình", "In báo giá (PDF)", "Chia sẻ cấu hình".

### 2.3. Mẹo thiết kế chung (Aesthetics)
- **Theme (Chủ đề):** Nên có tùy chọn Dark Mode (Tone màu Đen / Xám đậm) cùng các điểm nhấn màu Neon (Xanh lá NVIDIA, Đỏ AMD, hoặc Xanh dương Intel) để tạo cảm giác "công nghệ" và cao cấp.
- **Micro-interactions:** 
  - Khi thêm linh kiện thành công, làm hiệu ứng thu nhỏ hình ảnh linh kiện và bay vào giỏ hàng hoặc bay sang Sidebar bên phải.
  - Sử dụng Skeleton Loader (khung hình xám nhấp nháy) khi đang chờ API trả về danh sách sản phẩm để che đi độ trễ mạng.
