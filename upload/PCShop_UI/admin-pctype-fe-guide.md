# Hướng dẫn Implement Frontend: Quản lý Mẫu PC (PcType) & Khe Cắm (Slots) của Admin

Tài liệu này là thiết kế chi tiết để đội Frontend (React/Vue/Angular) tích hợp chức năng Quản lý **Mẫu máy (PcType)** và **Khe cắm (PcTypeSlot)** dành cho trang Admin, sau khi đã có Backend API.

---

## 1. Cấu trúc Type / Interface (TypeScript)

Dựa theo DTO Backend, đây là các Interface cần khai báo ở Frontend:

```typescript
// 1. Kiểu dữ liệu Mẫu Máy (PcType)
export interface IPcType {
  id: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IPcTypeRequest {
  code: string;
  name: string;
  description: string;
  isActive: boolean;
}

// 2. Kiểu dữ liệu Khe cắm (PcTypeSlot)
export interface IPcTypeSlot {
  id: string;
  pcTypeId: string;
  slotCode: string;
  slotName: string;
  minQty: number;
  maxQty: number;
  isRequired: boolean;
  sortOrder: number;
  categories: { id: string; slug: string; name: string }[]; 
}

export interface IPcTypeSlotRequest {
  slotCode: string;
  slotName: string;
  minQty: number;
  maxQty: number;
  isRequired: boolean;
  sortOrder: number;
  categoryIds: string[]; // Frontend chỉ cần đẩy mảng String ID các Category lên Backend
}
```

---

## 2. API Service Layer (Axios Template)

Nên đặt tại `src/services/adminPcTypeService.ts` để gom nhóm các Endpoints quản lý Mẫu PC.

```typescript
import axios from 'axios';

// URL gốc của Microservice PC Build / Gateway
const API_BASE = 'http://localhost:9090/api/v1/admin/pc-types';
const PUBLIC_API_BASE = 'http://localhost:9090/api/v1/pc-builds/types'; 

// Hàm lấy token, nên dùng hàm có sẵn trong dự án thay vì localStorage chay
const getAuthOptions = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('admin_token')}`
  }
});

export const AdminPcTypeApi = {
  // --------- QUÀN LÝ PC TYPE ---------
  
  // Tạm dùng API public để lấy list, do chưa có API Get list riêng trong phần Admin
  getAllPcTypes: async (): Promise<IPcType[]> => {
    const response = await axios.get(PUBLIC_API_BASE);
    return response.data?.data || response.data;
  },

  createPcType: async (data: IPcTypeRequest) => {
    const response = await axios.post(API_BASE, data, getAuthOptions());
    return response.data;
  },

  updatePcType: async (id: string, data: IPcTypeRequest) => {
    const response = await axios.put(`${API_BASE}/${id}`, data, getAuthOptions());
    return response.data;
  },

  deletePcType: async (id: string) => {
    const response = await axios.delete(`${API_BASE}/${id}`, getAuthOptions());
    return response.data;
  },

  // --------- QUẢN LÝ PC TYPE SLOTS ---------

  getSlotsByPcTypeId: async (pcTypeId: string): Promise<IPcTypeSlot[]> => {
    const response = await axios.get(`${PUBLIC_API_BASE}/${pcTypeId}/slots`);
    return response.data?.data || response.data;
  },

  createSlot: async (pcTypeId: string, data: IPcTypeSlotRequest) => {
    const response = await axios.post(`${API_BASE}/${pcTypeId}/slots`, data, getAuthOptions());
    return response.data;
  },

  updateSlot: async (pcTypeId: string, slotId: string, data: IPcTypeSlotRequest) => {
    const response = await axios.put(`${API_BASE}/${pcTypeId}/slots/${slotId}`, data, getAuthOptions());
    return response.data;
  },

  deleteSlot: async (pcTypeId: string, slotId: string) => {
    const response = await axios.delete(`${API_BASE}/${pcTypeId}/slots/${slotId}`, getAuthOptions());
    return response.data;
  }
};
```

---

## 3. Gợi ý Màn hình UI/UX (Dashboard)

Xây dựng luồng UI theo mô hình Master-Detail (Ví dụ dùng UI Ant Design, MUI). Nên chia thành 2 cấu phần chính.

### 3.1 Màn hình Danh sách Mẫu PC (PcType Table)
- **Hiển thị:** Dùng 1 Table liệt kê Code, Tên máy, Mô tả, Cột Trạng thái (Nút Switch Bật/Tắt).
- **Tính năng (Actions):**
  - ➕ **Nội dung Tạo/Sửa (Modal):** Mở Popup gồm 4 ô input (Code, Tên, Mô tả, IsActive).
  - 🗑️ **Nút Xoá mềm:** Icon thùng rác ở mỗi dòng Table. Bấm vào => `deletePcType`.
  - ⚙️ **Nút "Cấu hình Khe Cắm" (Quan Trọng):** Nằm gọn trên Action từng hàng. Ấn vào đưa Admin sang màn hình quản lý `SLOT` của máy đó (hoặc hiển thị trượt từ lề phải - Drawer component).

### 3.2 Màn hình Chi tiết "Khe cắm" (PcTypeSlot Management)
- **Hiển thị:** Table thứ 2 cho riêng ID `PcType` đang chọn. Liệt kê các slot như MAIN, CPU, VGA.
- **Cột Bảng:** Tên hiển thị, Mã Code, Số lượng (Min-Max), Bắt buộc (Icon ✅/❌), Vị trí Sort.
- **Tính năng (Actions):**
  - ➕ **Form Thêm / Sửa Slot (Modal):**
    - Input: `slotCode` (vd: `cpu`, `ram`)
    - Input: `slotName` (vd: `Vi xử lý`, `Bộ nhớ RAM`)
    - Input Numbers: `minQty` & `maxQty` (mặc định lấy `1`)
    - Switch: `isRequired` (Bắt buộc phải chọn khi build cấu hình web không?)
    - Input Number: `sortOrder` (Số càng nhỏ càng nằm trên lúc khách dùng)
    - **Multi-Select Category (Cấu trúc cực quan trọng):** Select này call tới API GET ALL CATEGORY. Dropdown cho Admin search và tick vào các danh mục nào tương thích với khe cắm này, lấy ra mảng ID (`categoryIds`). Ví dụ khe `Lưu trữ` chọn thẻ `SSD` và `HDD`.

### 3.4. Flow Xử lý State (Lưu ý)
- Vì PcType và Slots có nhiều data lắt nhắt, tốt nhất là sau khi Frontend bắn API `POST/PUT/DELETE` trả về Success Alert (Màu Xanh), Frontend hãy chủ động gọi lại API `GET` để force-reload lại 2 Table này thay vì Update Cache bằng tay để tránh lỗi data bất đồng bộ.
