# PROMPT CHO AI AGENT — Kết nối FE với API thật qua Gateway

## TỔNG QUAN

Project FE React (Vite) + TypeScript + Tailwind CSS đang có nhiều page dùng DATA GIẢ hardcode.
Nhiệm vụ: thay thế data giả bằng API call thật qua Gateway (port 9090).

**QUY TẮC QUAN TRỌNG:**
1. GIỮ NGUYÊN giao diện/UI/CSS — chỉ thay data source
2. KHÔNG thay đổi layout, style, component structure
3. KHÔNG cài thêm dependency mới (đã có axios, keycloak-js, react-router-dom)
4. Dùng pattern có sẵn trong project: `api.ts` (fetch) cho page mới, `apiClient.ts` (axios) cho page đã dùng BaseService
5. Tất cả API gọi qua Gateway `http://localhost:9090`, KHÔNG gọi trực tiếp service

---

## HAI API PATTERN TRONG PROJECT

### Pattern 1: `src/config/api.ts` (fetch + keycloak token) — KHUYẾN NGHỊ dùng cho code mới
```typescript
import { api, userApi } from '../../config/api';

// Gọi API
const res = await api.get('/api/v1/users/me');
const data = await res.json();

// Hoặc dùng shorthand
const res = await userApi.getMe();
const data = await res.json();
```

### Pattern 2: `src/shared/services/apiClient.ts` (axios + BaseService) — dùng cho code đã có
```typescript
import { BaseService } from '../../shared/services/BaseService';
// Các service kế thừa BaseService, gọi this.get(), this.post()...
```

**LƯU Ý:** `apiClient.ts` dùng axios, `api.ts` dùng fetch. Cả hai đều trỏ port 9090 và tự inject token.

---

## BACKEND API REFERENCE

### User Service (qua Gateway)
```
GET    /api/v1/users/me                        → { message, statusCode, data: UserProfile }
PUT    /api/v1/users/me                        → Cập nhật profile (body: UpdateProfileRequest)
POST   /api/v1/users/me/complete               → Hoàn thiện profile
GET    /api/v1/users/me/completion-status       → { data: { isCompleted, percentage, missingFields } }
POST   /api/v1/users/me/addresses              → Thêm địa chỉ (body: AddressDto)
PUT    /api/v1/users/me/addresses/{index}       → Sửa địa chỉ
DELETE /api/v1/users/me/addresses/{index}       → Xóa địa chỉ
PATCH  /api/v1/users/me/addresses/{index}/default → Đặt mặc định
PUT    /api/v1/users/me/preferences             → Cập nhật preferences
GET    /api/v1/users/me/loyalty-points          → Điểm tích lũy
POST   /api/v1/users/me/avatar                  → Upload avatar (multipart/form-data)
DELETE /api/v1/users/me/avatar                  → Xóa avatar
GET    /api/v1/users/me/wishlist                → Danh sách wishlist
POST   /api/v1/users/me/wishlist                → Thêm wishlist (body: { productId })
DELETE /api/v1/users/me/wishlist/{productId}    → Xóa wishlist
GET    /api/v1/users/me/wishlist/check/{productId} → Check trong wishlist

GET    /api/v1/admin/users?page=0&size=20       → Danh sách user (admin)
GET    /api/v1/admin/users/search?keyword=...&status=... → Tìm kiếm (admin)
GET    /api/v1/admin/users/{id}                 → Chi tiết user (admin)
DELETE /api/v1/admin/users/{id}                 → Xóa user (admin)
POST   /api/v1/admin/users                      → Tạo user (admin)
```

### UserProfile Response shape:
```json
{
  "message": "...",
  "statusCode": "200",
  "data": {
    "id": "...",
    "keycloakUserId": "...",
    "email": "nguyenvant@email.com",
    "username": "nguyenvant123",
    "firstName": "Nguyen",
    "lastName": "Van T",
    "phoneNumber": "0901234567",
    "dateOfBirth": "2000-03-16",
    "gender": "MALE",
    "avatarUrl": "https://skillneststorage.blob.core.windows.net/avatars/...",
    "shippingAddresses": [
      {
        "label": "Nhà riêng",
        "receiverName": "Văn T",
        "phoneNumber": "0901234567",
        "addressLine": "123 Lê Lợi",
        "ward": "Bến Thành",
        "district": "1",
        "city": "HCM",
        "postalCode": "700000",
        "isDefault": true
      }
    ],
    "preferences": { "language": "Vietnamese", "currency": "VNĐ", ... },
    "loyaltyPoints": 0,
    "profileCompleted": true,
    "completionPercentage": 100.0,
    "status": "ACTIVE",
    "totalOrders": 0,
    "totalSpent": 0.0,
    "createdAt": "...",
    "updatedAt": "...",
    "lastLoginAt": "..."
  }
}
```

### Order Service (qua Gateway)
```
GET    /api/carts                → Giỏ hàng của user
POST   /api/carts                → Tạo cart
GET    /api/cart-items            → Danh sách item trong cart
POST   /api/cart-items            → Thêm item vào cart
PUT    /api/cart-items/{id}       → Cập nhật quantity
DELETE /api/cart-items/{id}       → Xóa item
GET    /api/orders                → Danh sách đơn hàng
POST   /api/orders                → Tạo đơn hàng
GET    /api/orders/{id}           → Chi tiết đơn hàng
GET    /api/promotions            → Danh sách khuyến mãi
```

### Product Service (qua Gateway) — ĐÃ HOẠT ĐỘNG, không cần sửa
```
GET    /api/v1/products           → Danh sách sản phẩm (public)
GET    /api/v1/products/{id}      → Chi tiết sản phẩm (public)
GET    /api/v1/brands             → Brands (public)
GET    /api/v1/categories         → Categories (public)
GET    /api/v1/product-variants   → Variants (public)
```

---

## 4 PAGE CẦN SỬA

### PAGE 1: AccountPage.tsx (src/features/account/AccountPage.tsx)

**Hiện tại:** Toàn bộ hardcode: tên "Nguyễn Văn A", email, SĐT, ngày sinh, đơn hàng giả, địa chỉ giả.

**Cần làm:**
1. Import `useAuth` từ hooks và `api` từ config/api.ts
2. Fetch `/api/v1/users/me` khi component mount → hiển thị data thật
3. Avatar: hiển thị `avatarUrl` từ API. Nút camera → gọi POST `/api/v1/users/me/avatar` (multipart upload)
4. Nút "Chỉnh sửa hồ sơ" → mở form edit, submit PUT `/api/v1/users/me`
5. Phần "Đơn hàng gần đây" → fetch GET `/api/orders` (nếu Order Service chưa trả data thì hiện "Chưa có đơn hàng")
6. Phần "Địa chỉ" → render từ `shippingAddresses` array, nút thêm/sửa/xóa gọi API tương ứng
7. Nút "Đăng xuất" → gọi `logout()` từ useAuth
8. Sidebar navigation: "Danh sách yêu thích" → link đến trang wishlist
9. Xử lý loading state và error state

**Code pattern:**
```tsx
import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../config/api';

const AccountPage = () => {
  const { isAuthenticated, user, logout, login } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchProfile = async () => {
      try {
        const res = await api.get('/api/v1/users/me');
        const data = await res.json();
        setProfile(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [isAuthenticated]);

  if (!isAuthenticated) { login(); return null; }
  if (loading) return <div>Đang tải...</div>;
  // ... render với profile.firstName, profile.email, profile.shippingAddresses, etc.
};
```

**Avatar upload:**
```tsx
const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const formData = new FormData();
  formData.append('file', file);

  // Dùng fetch trực tiếp vì api.ts auto set Content-Type: application/json
  const token = keycloak.token;
  const res = await fetch('http://localhost:9090/api/v1/users/me/avatar', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData, // KHÔNG set Content-Type, browser tự thêm multipart boundary
  });
  const data = await res.json();
  setProfile(data.data); // cập nhật profile với avatarUrl mới
};
```

---

### PAGE 2: CustomersPage.tsx (src/features/admin/CustomersPage.tsx)

**Hiện tại:** Dùng `initialCustomers` array hardcode 10 customer giả.

**Cần làm:**
1. Thay data giả bằng fetch GET `/api/v1/admin/users?page=0&size=20`
2. Search input → gọi GET `/api/v1/admin/users/search?keyword=...`
3. Nút "Add customer" → mở modal/form, submit POST `/api/v1/admin/users`
4. Hiển thị: name = `firstName + lastName`, location = lấy từ `shippingAddresses[0].city`, orders = `totalOrders`, spent = `totalSpent`, status = `status`
5. Pagination nếu có nhiều user
6. Trang này cần ADMIN role → wrap với ProtectedRoute hoặc check role trong component

**Mapping data từ API → UI:**
```tsx
// API trả:
// { data: { content: [...users], page, size, totalElements, totalPages } }

// Map sang UI:
customers.map(user => ({
  name: `${user.firstName} ${user.lastName}`,
  location: user.shippingAddresses?.[0]?.city || 'N/A',
  orders: user.totalOrders || 0,
  spent: `${(user.totalSpent || 0).toLocaleString()}đ`,
  status: user.status, // "ACTIVE" hoặc "INACTIVE"
}))
```

**Search debounce:**
```tsx
// Debounce search 300ms để không gọi API mỗi keystroke
useEffect(() => {
  const timer = setTimeout(() => {
    if (query.trim()) {
      fetchSearchResults(query);
    } else {
      fetchAllCustomers();
    }
  }, 300);
  return () => clearTimeout(timer);
}, [query]);
```

---

### PAGE 3: CartPage.tsx (src/features/cart/CartPage.tsx)

**Hiện tại:** Dùng `useShop()` context (ShopContext) với cart state local.

**Cần làm:**
- Giữ nguyên ShopContext cho local cart (add/remove trên FE)
- THÊM sync với Order Service khi cần:
  - Khi user đăng nhập → fetch GET `/api/carts` để load cart từ server
  - Khi thêm/xóa item → POST/DELETE `/api/cart-items`
  - Khi checkout → POST `/api/orders`

**LƯU Ý:** Nếu Order Service chưa sẵn sàng (chưa có endpoint phù hợp), thì giữ nguyên local cart, chỉ thêm TODO comments cho team Order Service bổ sung sau. KHÔNG break CartPage hiện tại.

**Approach an toàn:**
```tsx
// Trong ShopContext hoặc CartPage, thêm logic:
useEffect(() => {
  if (!isAuthenticated) return;
  // TODO: Sync cart với server khi Order Service sẵn sàng
  // const res = await api.get('/api/carts');
  // Merge server cart với local cart
}, [isAuthenticated]);
```

---

### PAGE 4: LoginPage.tsx (src/features/auth/LoginPage.tsx)

**Hiện tại:** Form login tự thiết kế (email + password), KHÔNG gọi Keycloak.

**Cần làm:**
- Nút "Đăng nhập" → gọi `keycloak.login()` (redirect sang Keycloak)
- Nút "Đăng ký" → gọi `keycloak.register()` (redirect sang Keycloak)
- GIỮ NGUYÊN UI đẹp hiện tại — chỉ thay đổi behavior của button

**QUAN TRỌNG:** KHÔNG xóa form UI. Thay đổi tối thiểu:

```tsx
import { useAuth } from '../../hooks/useAuth';

const LoginPage = () => {
  const { isAuthenticated, login, register } = useAuth();

  // Nếu đã đăng nhập → redirect về home
  if (isAuthenticated) {
    window.location.href = '/';
    return null;
  }

  return (
    // ... giữ nguyên toàn bộ UI ...
    // Chỉ thay đổi:
    // 1. Nút "Đăng nhập" onClick → login()
    // 2. Tab "Đăng ký" onClick → register()
    // 3. Form onSubmit → login() thay vì e.preventDefault()
    // 4. Có thể ẩn trường email/password vì Keycloak xử lý, 
    //    HOẶC giữ UI như cũ nhưng button redirect sang Keycloak
  );
};
```

**Cách tiếp cận:** Giữ UI đẹp, nhưng khi user bấm "Đăng nhập", redirect sang Keycloak. Sau khi Keycloak xong, redirect về FE. Nếu muốn giữ form đẹp, có thể hiển thị form nhưng nút submit gọi keycloak.login() — user sẽ thấy form rồi được redirect sang Keycloak.

---

## THÊM VÀO `src/config/api.ts` (nếu cần)

Bổ sung thêm shorthand cho các API mới:

```typescript
export const adminApi = {
  getUsers: (page = 0, size = 20) => api.get(`/api/v1/admin/users?page=${page}&size=${size}`),
  searchUsers: (keyword: string, status?: string) => {
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (status) params.set('status', status);
    return api.get(`/api/v1/admin/users/search?${params.toString()}`);
  },
  createUser: (data: unknown) => api.post('/api/v1/admin/users', data),
  deleteUser: (id: string) => api.delete(`/api/v1/admin/users/${id}`),
};

export const wishlistApi = {
  getAll: () => api.get('/api/v1/users/me/wishlist'),
  add: (productId: string) => api.post('/api/v1/users/me/wishlist', { productId }),
  remove: (productId: string) => api.delete(`/api/v1/users/me/wishlist/${productId}`),
  check: (productId: string) => api.get(`/api/v1/users/me/wishlist/check/${productId}`),
};

export const orderApi = {
  getOrders: () => api.get('/api/orders'),
  getOrderById: (id: string) => api.get(`/api/orders/${id}`),
  createOrder: (data: unknown) => api.post('/api/orders', data),
};

export const cartApi = {
  getCart: () => api.get('/api/carts'),
  getCartItems: () => api.get('/api/cart-items'),
  addCartItem: (data: unknown) => api.post('/api/cart-items', data),
  updateCartItem: (id: string, data: unknown) => api.put(`/api/cart-items/${id}`, data),
  removeCartItem: (id: string) => api.delete(`/api/cart-items/${id}`),
};
```

---

## QUY TẮC BẮT BUỘC

1. **GIỮ NGUYÊN UI** — không thay đổi CSS, layout, component structure
2. **Loading state** — hiển thị skeleton/spinner khi đang fetch
3. **Error handling** — try/catch, hiển thị thông báo lỗi cho user
4. **Redirect khi chưa login** — page cần auth mà chưa login → gọi `login()` từ useAuth
5. **Token tự inject** — dùng `api.ts` hoặc `apiClient.ts`, KHÔNG tự thêm Authorization header
6. **TypeScript** — define interface/type cho API response, không dùng `any` nếu có thể
7. **Không break trang khác** — nếu sửa shared component, đảm bảo không ảnh hưởng page khác
8. **CartPage** — nếu Order Service chưa sẵn sàng, giữ local cart + thêm TODO
9. **UTF-8** — file hiện tại có encoding issue (ÄÃ¢, á»), giữ nguyên encoding, không sửa text cũ

---

## THỨ TỰ IMPLEMENT

1. Bổ sung `adminApi`, `wishlistApi`, `orderApi`, `cartApi` vào `src/config/api.ts`
2. Sửa `LoginPage.tsx` (đơn giản nhất — chỉ thay button behavior)
3. Sửa `AccountPage.tsx` (fetch profile thật, avatar, addresses)
4. Sửa `CustomersPage.tsx` (fetch admin/users, search, pagination)
5. Sửa `CartPage.tsx` (thêm TODO hoặc sync nếu Order Service sẵn sàng)

---

## SAU KHI XONG, TEST

1. Mở FE → trang chủ hiện sản phẩm (đã OK từ trước)
2. Bấm Đăng nhập → redirect Keycloak → login → redirect về FE
3. Vào trang Account → hiện đúng tên, email, SĐT, avatar từ API
4. Upload avatar → ảnh thay đổi, lưu trên Azure
5. Vào trang Admin > Customers → hiện danh sách user thật từ DB
6. Search customer → kết quả filter theo keyword
7. Giỏ hàng vẫn hoạt động (local hoặc sync server)
