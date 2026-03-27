# Tài Liệu Hướng Dẫn Kích Hoạt API & Gợi Ý UI (Web E-commerce)

Tài liệu này tổng hợp toàn bộ các API liên quan đến thao tác của người dùng cuối (User/Customer) trên hệ thống (dựa theo backend hiện tại), kèm theo các gợi ý chi tiết về cách thiết kế giao diện (UI) theo chuẩn Web Bán Hàng hiện đại để Frontend có thể dễ dàng implement.

---

## 1. Hệ Thống Các API Cho User (Frontend Integration)

### 1.1. Quản Lý Tài Khoản & Hồ Sơ (User Profile)
* Base URL: `/api/v1/users/me`
* Yêu cầu: Header `Authorization: Bearer <Keycloak_Token>`

| Feature | Method | Endpoint | Mô tả |
| :--- | :---: | :--- | :--- |
| **Lấy Profile** | `GET` | `/api/v1/users/me` | Lấy thông tin user hiện tại (Tự tạo nếu đăng nhập lần đầu tiên). |
| **Hoàn tất Profile**| `POST` | `/api/v1/users/me/complete` | Cập nhật thông tin bắt buộc lần đầu (thường là sau Sign Up). |
| **Cập nhật Profile**| `PUT` | `/api/v1/users/me` | Chỉnh sửa thông tin cá nhân. |
| **Trạng thái Profile**| `GET` | `/api/v1/users/me/completion-status`| Kiểm tra xem thủ tục profile đã hoàn tất chưa (Còn thiếu field nào). |
| **Tải Avatar** | `POST` | `/api/v1/users/me/avatar` | Truyền file qua `multipart/form-data` (Nên nén nhỏ dưới 5MB). |
| **Xóa Avatar** | `DELETE`| `/api/v1/users/me/avatar` | Xóa và quay về hình mặc định. |

### 1.2. Sổ Địa Chỉ Giao Hàng (Shipping Address)
* Base URL: `/api/v1/users/me/addresses`

| Feature | Method | Endpoint | Mô tả |
| :--- | :---: | :--- | :--- |
| **Thêm địa chỉ** | `POST` | `/api/v1/users/me/addresses` | Thêm mới 1 địa chỉ giao hàng vào danh sách. |
| **Sửa địa chỉ** | `PUT` | `/api/v1/users/me/addresses/{index}`| Cập nhật địa chỉ tại vị trí tương ứng (`index`). |
| **Xóa địa chỉ** | `DELETE`| `/api/v1/users/me/addresses/{index}`| Xóa theo `index`. |
| **Đặt Mặc định** | `PATCH` | `/api/v1/users/me/addresses/{index}/default` | Đặt địa chỉ làm tùy chọn mặc định, tiện cho Checkout nhanh. |

### 1.3. Cài Đặt (Preferences) & Điểm Thưởng (Loyalty Points)
| Feature | Method | Endpoint | Mô tả |
| :--- | :---: | :--- | :--- |
| **Cập nhật Cài đặt**| `PUT` | `/api/v1/users/me/preferences` | Đổi ngôn ngữ, bật nhận thông báo (tùy cấu hình logic). |
| **Xem Điểm thưởng** | `GET` | `/api/v1/users/me/loyalty-points` | Lấy ra tổng điểm loyalty hiện diện của user. |

### 1.4. Sản Phẩm Yêu Thích (Wishlist)
* Base URL: `/api/v1/users/me/wishlist`

| Feature | Method | Endpoint | Mô tả |
| :--- | :---: | :--- | :--- |
| **Lấy danh sách** | `GET` | `/api/v1/users/me/wishlist` | Lấy toàn bộ Sản phẩm user đã thả tim. |
| **Thêm vào list** | `POST` | `/api/v1/users/me/wishlist` | Payload: `{"productId": "String"}` |
| **Xóa khỏi list** | `DELETE`| `/api/v1/users/me/wishlist/{productId}`| Bỏ tim khỏi một Sản phẩm. |
| **Check trạng thái** | `GET` | `/api/v1/users/me/wishlist/check/{productId}`| Gọi ở màn hình Product Detail để Render màu tim (Đỏ/Trắng) mà không tải hết list. |
| **Đếm số SP** | `GET` | `/api/v1/users/me/wishlist/count` | Refresh cái cục Notification tròn nhỏ xíu trên top header. |

### 1.5. Giỏ Hàng (Cart Items) & Đặt Hàng (Orders)
| Feature | Method | Endpoint | Base URL | Mô tả |
| :--- | :---: | :--- | :--- | :--- |
| **Tạo Item** | `POST` | `/` | `/api/v1/cart-items` | Thêm một Option hoặc Loại hàng (SKU) vào trong Giỏ hàng. |
| **Xem giỏ hàng** | `GET` | `/cart/{cartId}`| `/api/v1/cart-items` | Lấy chi tiết các List Item theo `cartId`. |
| **Lấy List Item** | `GET` | `/` | `/api/v1/cart-items` | Lấy toàn bộ List Item có trong hệ thống hiện tại của KH. |
| **Sửa/Xóa Item** | `PUT/DEL`| `/{id}` | `/api/v1/cart-items` | Đổi số lượng Unit / Quăng Item khỏi giỏ. |
| **Tạo Order** | `POST` | `/` | `/api/v1/orders` | Tái tổ chức Checkout giỏ hàng -> Order. (Submit). |
| **Xem Đơn & CT** | `GET` | `/` và `/{id}` | `/api/v1/orders` | Danh sách lịch sử Order và Tra cứu cụ thể đơn (Trạng thái đơn). |
| **Khuyến mãi/Item**| `PATCH` | `/{orderId}/promotion/{promotionId}` | `/api/v1/orders` | Áp mã Khuyến mãi vào Bill hoặc thêm Items cho Đơn hàng. |

---

## 2. Gợi Ý Implement Giao Diện (UI/UX) Chuẩn Web Bán Hàng

Để frontend hoạt động trơn tru với các APIs backend trên và đồng thời tối ưu hóa được tỉ lệ giữ chân (Retention Rate) của một Web E-Commerce hiện đại, bạn nên cấu trúc User Interface (UI) theo các block dưới đây:

### 2.1. Global Header & Thanh Điều Hướng (Navigation Bar)
Nằm ở trên cùng của màn hình trên Desktop và dạng Bottom-Nav trên Mobile.
* **Khu vực Authentication:** Thay vì đổi trang (Page Redirect), nên có **Dropdown/Popup User Portal** nếu đã gọi `GET /api/v1/users/me` thành công để hiển thị `Avatar` nhỏ góc trên phải kèm chào `Hi, [Name]`. Dropdown rơi ra các Link: "Tài khoản của tôi", "Đơn mua", "Đăng xuất" (Xóa bộ nhớ LocalStorage đối với Token).
* **Nút ♥ Wishlist Icon:** Thiết kế Icon outline. Phía trên chóa 1 vòng badge số lượng (Gọi đến `api/v1/users/me/wishlist/count`). Bấm vào gọi List Wishlist bung ra dưới dạng Sidebar (Drawer bên phải) hoặc thả xuống.
* **Nút 🛒 Giỏ Hàng:** Thiết kế dạng Drawer khi Focus vào sẽ trượt ra list danh sách `cartItems`. Hiển thị Nút "Vào giỏ hàng" và "Thanh Toán".

### 2.2. Trang Chi Tiết Sản Phẩm (Product Detail Page - PDP)
* **Action Block:** Ngay phía dưới giá sản phẩm, hãy đặt 2 form thao tác:
  1. `<Button>` "Thêm Vào Giỏ Hàng" (Cùng chức năng với CartItem Post `/api/v1/cart-items` - có Notification Toast xanh báo đã thêm). 
  2. Nút "Yêu thịch" `Icon Heart`. Ngay khi mount, web cần call liền `/users/me/wishlist/check/{productId}` -> Để Solid fill đỏ nếu là `true`. Bấm vào sẽ tự Post (thay đổi state -> Solid Fill) hoặc Delete (thay đổi trạng thái ra Outline Fill).
* Nếu UI mượt, các trạng thái này cần xài "Optimistic Update": Đổi màu UI + Tăng số đếm ở Header ngay lập tức, trong khi Background API vẫn post để có cảm giác "Bức Tốc".

### 2.3. User Dashboard (Trang "Tài Khoản Của Tôi")
Sử dụng Template kiểu **Cột Trái (Sidebar Navigation)** và **Nội dung (Main Content - Bên Phải)**.
* **Tab Hồ Sơ (`PUT /users/me`)**: Có avatar chà bá nằm giữa. Upload bằng Input Type="File". Upload lên `/avatar` xong phải update lại State để load Avatar mới mà không Refresh page. Phía dưới là Form điền Username/Số điện thoại.
* **Sổ Địa Chỉ (Addresses)**: Hiển thị giao diện "Mạng lưới thẻ (Grid Cards)". Mỗi card là 1 địa chỉ. Nên có icon "Home", "Company".
  * Thẻ nào Gọi `PATCH .../default` thì đính cho 1 cái Ribbon Badge màu Cam "Mặc Định".
  * Nút "Sửa/Xóa" bằng Icon nhỏ nằm trong Card. Nút `+ Thêm địa chỉ mới` bằng 1 nút Viền nét đứt chà bá ở vị trí đầu tiên hoặc cuối cùng.
* **Lịch sử Đơn Mua (Orders)**: Liệt kê dạng List (Dòng). Thêm các "Tabs" lọc: `Chờ thanh toán | Đang chuẩn bị | Đang giao | Đã giao | Đã hủy`.
  * Có Nút "Xem chi tiết" gọi API /api/v1/orders/{id} bung 1 Dialog xem Journey giao hàng.
* **Điểm Tích Luỹ**: Làm cục Card giống như "Thẻ Gold/Silver/Platinum" hiển thị `GET /.../loyalty-points` rất to -> Tăng mức độ quay lại của Khách (Gamification).

### 2.4. Checkout Flow (Luồng Thanh Toán)
Đây là màn hình Drop-Off cao nhất (rớt khách), cần dọn dẹp (Clean UI), ít rối mắt:
* **Bước 1 - Thông tin Giao Hàng**: Auto load `shipping_address` default qua `/users/me`. Cho một nút nhỏ "Đổi Địa Chỉ" -> Ấn vào hiện Modal danh sách các Address còn lại giống trong Dashboard.
* **Bước 2 - Voucher/Points**: Render Box điền Promotion. Ai có thì Click áp ngay mã (`PATCH /api/v1/orders/{orderId}/promotion/{promotionId}`).
* **Bước 3 - Place Order (Đặt Hàng)**: Gọi `POST /api/v1/orders` -> Show Spinner (Đang xử lý) đè lên màn hình -> Nếu `HttpStatus.CREATED` bắn pháo hoa Confetti và trả về Màn Hình Cuối "Thanh Toán Hoàn Tất". Cấm Back ngược.

### 2.5. Error Handing (Trải Nghiệm Bắt Lỗi)
* **401 Unauthorized**: Có Codec cho logic Axios/Fetch Interceptor. Lập tức bắn Redirect về `?redirect=login` nếu phiên đăng nhập Keycloak hết hạn.
* **Toast Library (Vd: React Hot Toast, Sonner)**: 
  * "Đã thêm x vào thẻ giỏ" => Toast Success tự tắt sau 3 giây phía phải.
  * "Lỗi kết nối mạng" => Toast Error đỏ phía dưới màn hình.
  * Việc tích hợp Toast làm cho User thấy E-commerce cực kì Responsive thay vì các màn hình Alert truyền thống rườm rà.
