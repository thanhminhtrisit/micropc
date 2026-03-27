# Hướng dẫn Flow cho Kỹ thuật viên (Technician Guide)

Tài liệu này cung cấp các API endpoints liên quan đến quy trình làm việc của Technician (Kỹ thuật viên lắp ráp PC) cùng với các gợi ý thiết kế giao diện (UI) cho trang quản lý của Technician.

---

## 1. Danh sách APIs cho Technician

### 1.1 Nhận đơn lắp ráp PC (Claim PC Build)
Khi một Kỹ thuật viên muốn nhận một yêu cầu lắp ráp PC (đang ở trạng thái `PENDING`), họ sẽ gọi API này.

*   **Service**: `ProductService`
*   **Endpoint**: `PATCH /api/v1/pc-builds/{id}/claim`
*   **Mô tả**: API này sẽ chuyển trạng thái của `PcBuild` thành `CLAIMED`, đồng thời tự động gọi sang `OrderService` để lưu `technicianId` và `technicianName` vào trong `Order` của khách hàng.
*   **Query Parameters**:
    *   `staffId` (String): ID của kỹ thuật viên.
    *   `staffName` (String): Tên của kỹ thuật viên.
*   **Request Body**: *(Không có)*
*   **Success Response (200 OK)**:
    ```json
    {
      "id": "64b1c2...",
      "userId": "user-123",
      "staffId": "tech-001",
      "staffName": "Nguyen Van A",
      "status": "CLAIMED",
      "pcTypeId": "64b0f...",
      "totalEstimated": 21500000,
      "claimedAt": "2026-03-23T10:00:00Z",
      // ... các field khác của PcBuild
    }
    ```

### 1.2 Xác nhận Hoàn thành lắp ráp & Giao hàng (Complete Order)
Khi Kỹ thuật viên đã lắp ráp xong và bàn giao cho khách hàng thành công, họ sẽ gọi API complete trên `OrderService`.

*   **Service**: `OrderService`
*   **Endpoint**: `PATCH /api/v1/orders/{orderId}/complete`
*   **Mô tả**: API này đánh dấu `Order` thành `DELIVERED`, đồng thời tự động gọi sang `ProductService` để cập nhật trạng thái của `PcBuild` liên quan thành `COMPLETED`.
*   **Path Variables**:
    *   `orderId` (Integer): ID của đơn hàng.
*   **Request Body**: *(Không có)*
*   **Success Response (200 OK)**:
    ```json
    {
      "id": 12,
      "orderNumber": "ORD-202312-0001",
      "userId": "user-123",
      "technicianId": "tech-001",
      "technicianName": "Nguyen Van A",
      "status": "DELIVERED",
      "subtotal": 21500000,
      "grandTotal": 21500000,
      "orderItems": [
        {
          "id": 45,
          "productVariantId": "vari-123",
          "pcBuildId": "64b1c2...", // Relates to the PC Build
          "productNameSnapshot": "Custom Gaming PC Build",
          "unitPrice": 21500000,
          "quantity": 1
        }
      ],
      // ... các field khác
    }
    ```

---

## 2. Gợi ý Thiết kế UI/UX cho Technician (Technician Dashboard)

Đối với role Technician, giao diện cần tối giản để tập trung vào việc quản lý tiến độ lắp ráp và giao nhận. Gợi ý bạn thiết kế Dashboard với 3 màn hình chính:

### Màn hình 1: Việc mới chờ nhận (Pending Tasks)
*   **Chức năng**: Hiển thị tất cả các `PcBuild` hoặc `Order` có chứa PcBuild đang ở trạng thái Cần lắp ráp (`PENDING`).
*   **UI Elements**:
    *   Một danh sách dạng Card (Grid) hoặc Table liệt kê mã đơn, ngày đặt, khách hàng và thông tin sơ bộ cấu hình.
    *   Một nút **"Nhận đơn" (Claim Task)** màu xanh nổi bật để trigger API `PATCH /api/v1/pc-builds/{id}/claim`.
*   **Data fetch**: Gọi API get ALL Pending (`GET /api/v1/pc-builds/pending` từ ProductService).

### Màn hình 2: Việc của tôi (My Assigned Tasks)
*   **Chức năng**: Hiển thị các đơn hàng/PC Build mà Technician hiện tại đang đảm nhận (Trạng thái `CLAIMED` / `BUILDING`).
*   **UI Elements**:
    *   Chia làm 2 cột hoặc ứng dụng Kanban-board (Kéo thả).
        *   Cột 1: *Đang tiến hành lắp ráp (In Progress)*.
        *   Cột 2: *Sẵn sàng giao (Ready for Delivery)*.
    *   Mỗi card hiển thị: `Mã Order`, `Mã PC Build`, `Tên Khách Hàng`, `Danh sách linh kiện chi tiết` (Rất quan trọng để Technician nhìn vào và đi nhặt đồ lắp ráp).
    *   Nút **"Đánh dấu Hoàn thành" (Mark as Completed)** để trigger API `PATCH /api/v1/orders/{orderId}/complete`.

### Màn hình 3: Lịch sử công việc (Task History)
*   **Chức năng**: Xem lại các đơn hàng và PC Build Technician này đã thực hiện xong (Để làm KPI hoặc tính lương).
*   **UI Elements**:
    *   Danh sách `DELIVERED` Orders hoặc `COMPLETED` PC Builds có lọc theo ngày tháng.
    *   Hiển thị chi tiết hoa hồng / KPI cho mỗi đơn hoàn thành (Nếu có).

---

## 3. Tóm tắt Flow Luồng hệ thống (Data Flow)

1. Tham khảo đơn mới: Technician vào **Pending Tasks**.
2. Phân công: Technician bấm **Claim**, FE truyền `staffId` & `staffName` (từ context của Auth token) gọi API `PATCH pc-builds/{id}/claim`.
3. Đồng bộ: Backend ProductService tự động notify cho OrderService update `technicianId`. Đơn hàng thuộc về Technician này.
4. Lắp ráp: Technician qua tab **My Assigned Tasks**, click vào xem Chi tiết Linh kiện để đi lấy kho và lắp ráp.
5. Giao hàng & Hoàn tất: Kỹ thuật viên đi giao hoặc bàn giao cho Shipper nội bộ. Sau khi chốt đơn, bấm **Complete**. FE gọi `PATCH orders/{orderId}/complete`.
6. Kết thúc: Trạng thái Order chuyển thành `DELIVERED`. Backend OrderService tự notify ProductService đổi PcBuild sang `COMPLETED`. Mọi thứ đồng bộ hoàn toàn.
