# PHÂN TÍCH CÁC TRƯỜNG THUỘC TÍNH TRONG CÁC DOCUMENT MODELS

## 📋 MỤC LỤC
1. [Product - Sản phẩm](#1-product---sản-phẩm)
2. [ProductVariant - Biến thể sản phẩm](#2-productvariant---biến-thể-sản-phẩm)
3. [Variant - Loại thuộc tính](#3-variant---loại-thuộc-tính)
4. [VariantOption - Giá trị thuộc tính](#4-variantoption---giá-trị-thuộc-tính)
5. [ProductVariantOption - Cấu hình biến thể](#5-productvariantoption---cấu-hình-biến-thể)
6. [WarrantyPolicy - Chính sách bảo hành](#6-warrantypolicy---chính-sách-bảo-hành)
8. [Brand - Thương hiệu](#8-brand---thương-hiệu)
9. [Category - Danh mục](#9-category---danh-mục)

---

## 1. Product - Sản phẩm
**Collection:** `products`  
**Mục đích:** Lưu thông tin sản phẩm gốc (Master Product)

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|--------|--------------|-----------|-------|
| `id` | String | @Id, Primary Key | ID duy nhất của sản phẩm (MongoDB ObjectId) |
| `categoryId` | String | Foreign Key | Tham chiếu đến Category - danh mục sản phẩm thuộc về |
| `brandId` | String | Foreign Key | Tham chiếu đến Brand - thương hiệu của sản phẩm |
| `name` | String | Required | Tên sản phẩm (VD: "Laptop Dell XPS 15") |
| `slug` | String | @Indexed(unique=true) | URL-friendly name (VD: "laptop-dell-xps-15") |
| `description` | String | Optional | Mô tả chi tiết về sản phẩm (HTML/Text) |
| `thumbnailUrl` | String | Optional | Đường dẫn ảnh đại diện sản phẩm |
| `isActive` | String | Status | Trạng thái hoạt động ("active"/"inactive") |
| `createdAt` | LocalDateTime | Timestamp | Thời điểm tạo bản ghi |
| `updatedAt` | LocalDateTime | Timestamp | Thời điểm cập nhật lần cuối |

**💡 Lưu ý:**
- `isActive` nên dùng kiểu `Boolean` thay vì `String` để dễ query
- Product là "cha" của nhiều ProductVariant (1-N relationship)
- `slug` được index unique để SEO và tránh trùng lặp URL

---

## 2. ProductVariant - Biến thể sản phẩm
**Collection:** `product_variants`  
**Mục đích:** Lưu các phiên bản cụ thể của sản phẩm (SKU level)

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|--------|--------------|-----------|-------|
| `id` | String | @Id, Primary Key | ID duy nhất của biến thể |
| `productId` | String | Foreign Key, Required | Tham chiếu đến Product - sản phẩm gốc |
| `sku` | String | @Indexed(unique=true) | Mã SKU duy nhất (VD: "DELL-XPS15-16GB-512GB") |
| `barcode` | String | Optional | Mã vạch để quét (EAN-13, UPC-A...) |
| `price` | BigDecimal | Required | Giá bán hiện tại của biến thể này |
| `compareAtPrice` | BigDecimal | Optional | Giá niêm yết gốc (để hiển thị % giảm giá) |
| `stockQty` | Integer | Required, >= 0 | Số lượng tồn kho hiện tại |
| `isActive` | String | Status | Trạng thái kinh doanh của biến thể |
| `createdAt` | LocalDateTime | Timestamp | Thời điểm tạo biến thể |
| `updatedAt` | LocalDateTime | Timestamp | Thời điểm cập nhật lần cuối |

**💡 Lưu ý:**
- `sku` phải unique trong toàn hệ thống
- `compareAtPrice` > `price` thì hiển thị "Giảm X%"
- `stockQty` = 0 thì hiển thị "Hết hàng"
- Mỗi variant đại diện cho một cấu hình cụ thể (VD: Màu Xanh + RAM 16GB)

**🔄 Quan hệ:**
- Một Product có nhiều ProductVariant (1-N)
- Một ProductVariant có nhiều ProductVariantOption (1-N)
- Một Brand có nhiều WarrantyPolicy (1-N)

---

## 3. Variant - Loại thuộc tính
**Collection:** `variants`  
**Mục đích:** Định nghĩa các loại thuộc tính/thông số kỹ thuật

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|--------|--------------|-----------|-------|
| `id` | String | @Id, Primary Key | ID duy nhất của loại thuộc tính |
| `name` | String | Required, Unique | Tên thuộc tính (VD: "RAM", "Màu sắc", "CPU") |
| `createdAt` | LocalDateTime | Timestamp | Thời điểm tạo |
| `updatedAt` | LocalDateTime | Timestamp | Thời điểm cập nhật |

**💡 Lưu ý:**
- Đây là "master data" - dữ liệu nền tảng, ít thay đổi
- Một Variant sẽ có nhiều VariantOption (1-N)
- Ví dụ thực tế:
  ```
  Variant: "RAM" 
    └─ VariantOption: "8GB", "16GB", "32GB"
  
  Variant: "Màu sắc"
    └─ VariantOption: "Xanh", "Đỏ", "Trắng"
  ```

---

## 4. VariantOption - Giá trị thuộc tính
**Collection:** `variant_options`  
**Mục đích:** Lưu các giá trị cụ thể của mỗi loại thuộc tính

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|--------|--------------|-----------|-------|
| `id` | String | @Id, Primary Key | ID duy nhất của giá trị |
| `variantId` | String | Foreign Key, Required | Tham chiếu đến Variant - loại thuộc tính |
| `value` | String | Required | Giá trị cụ thể (VD: "16GB", "Xanh Navy") |
| `sortOrder` | Integer | Optional | Thứ tự hiển thị (số nhỏ hơn hiển thị trước) |
| `createdAt` | LocalDateTime | Timestamp | Thời điểm tạo |
| `updatedAt` | LocalDateTime | Timestamp | Thời điểm cập nhật |

**💡 Lưu ý:**
- `sortOrder` giúp sắp xếp theo thứ tự mong muốn (VD: 8GB → 16GB → 32GB)
- Composite unique index nên là: `(variantId, value)` để tránh trùng lặp

**🔄 Quan hệ:**
- Một Variant có nhiều VariantOption (1-N)
- Một VariantOption được sử dụng bởi nhiều ProductVariantOption (1-N)

**📌 Ví dụ thực tế:**
```
variantId: "ram_001" (Variant.name = "RAM")
value: "16GB"
sortOrder: 2

→ Có nghĩa: Thuộc tính RAM có giá trị 16GB, hiển thị ở vị trí thứ 2
```

---

## 5. ProductVariantOption - Cấu hình biến thể
**Collection:** `product_variant_options`  
**Mục đích:** Ánh xạ một biến thể sản phẩm có những thuộc tính nào (Bridge Table)

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|--------|--------------|-----------|-------|
| `id` | String | @Id, Primary Key | ID duy nhất của bản ghi ánh xạ |
| `productVariantId` | String | Foreign Key, Required | Tham chiếu đến ProductVariant |
| `variantOptionId` | String | Foreign Key, Required | Tham chiếu đến VariantOption |

**💡 Lưu ý:**
- Đây là bảng quan hệ Many-to-Many giữa ProductVariant và VariantOption
- Nên tạo composite unique index: `(productVariantId, variantOptionId)`
- Không có timestamp vì đây chỉ là bảng mapping

**🔄 Luồng dữ liệu:**
```
ProductVariant (id: "pv001", sku: "DELL-XPS-16GB-512GB")
  └─ ProductVariantOption 1: variantOptionId = "vo_ram_16gb"
  └─ ProductVariantOption 2: variantOptionId = "vo_ssd_512gb"
  └─ ProductVariantOption 3: variantOptionId = "vo_color_silver"

→ Biến thể này có cấu hình: RAM 16GB + SSD 512GB + Màu Bạc
```

**📌 Use Case quan trọng:**
Khi khách hàng chọn:
- Màu: Xanh
- RAM: 16GB

API sẽ query:
```
Tìm ProductVariant có:
  - ProductVariantOption.variantOptionId IN (vo_color_blue, vo_ram_16gb)
  - COUNT = 2 (đủ cả 2 điều kiện)
```

---

## 6. WarrantyPolicy - Chính sách bảo hành
**Collection:** `warranty_policies`  
**Mục đích:** Định nghĩa các gói bảo hành có sẵn trong hệ thống

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|--------|--------------|-----------|-------|
| `id` | String | @Id, Primary Key | ID duy nhất của chính sách bảo hành |
| `brandId` | String | Foreign Key | Tham chiếu đến Brand - thương hiệu sở hữu chính sách |
| `name` | String | Required | Tên gói bảo hành (VD: "Bảo hành 12 tháng") |
| `durationMonths` | Integer | Required, > 0 | Thời hạn bảo hành (đơn vị: tháng) |
| `terms` | String | Optional | Điều khoản bảo hành (Text/HTML) |
| `provider` | String | Optional | Nhà cung cấp bảo hành (VD: "Hãng", "Phong Vũ") |
| `createdAt` | LocalDateTime | Timestamp | Thời điểm tạo |
| `updatedAt` | LocalDateTime | Timestamp | Thời điểm cập nhật |

**💡 Lưu ý:**
- Đây là "master data" được quản lý theo Thương hiệu.
- Hệ thống sẽ tự động tìm chính sách bảo hành dựa trên `brandId` của sản phẩm.

**📌 Ví dụ:**
```
name: "Bảo hành VIP 24 tháng"
durationMonths: 24
terms: "Đổi mới trong 7 ngày, bảo hành tận nhà..."
provider: "Phong Vũ"
```

---

---

## 7. [ĐÃ XÓA] ProductWarrantyPolicy
*(Tài liệu cũ: Trước đây hệ thống gán bảo hành cho từng Variant. Hiện tại đã chuyển sang gán cho Brand để tối giản quản lý)*

---

## 8. Brand - Thương hiệu
**Collection:** `brands`  
**Mục đích:** Quản lý các thương hiệu sản phẩm

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|--------|--------------|-----------|-------|
| `id` | String | @Id, Primary Key | ID duy nhất |
| `name` | String | Required, Unique | Tên thương hiệu (VD: "Dell", "Apple") |
| `slug` | String | @Indexed(unique=true) | URL-friendly (VD: "dell", "apple") |
| `createdAt` | LocalDateTime | Timestamp | Thời điểm tạo |
| `updatedAt` | LocalDateTime | Timestamp | Thời điểm cập nhật |

**💡 Lưu ý:**
- `slug` dùng cho URL: `/thuong-hieu/dell`
- Một Brand có nhiều Product (1-N)

---

## 9. Category - Danh mục
**Collection:** `categories`  
**Mục đích:** Quản lý cây danh mục sản phẩm (có cấp cha-con)

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|--------|--------------|-----------|-------|
| `id` | String | @Id, Primary Key | ID duy nhất |
| `name` | String | Required | Tên danh mục (VD: "Laptop", "Gaming") |
| `slug` | String | @Indexed(unique=true) | URL-friendly |
| `parentId` | String | Foreign Key, Optional | Tham chiếu đến Category cha (null = root) |
| `isActive` | String | Status | Trạng thái hiển thị |
| `createdAt` | LocalDateTime | Timestamp | Thời điểm tạo |
| `updatedAt` | LocalDateTime | Timestamp | Thời điểm cập nhật |

**💡 Lưu ý:**
- `parentId = null`: Danh mục gốc
- `parentId != null`: Danh mục con
- Hỗ trợ cây đa cấp (Tree Structure)

**📌 Ví dụ cấu trúc:**
```
Category 1: 
  id: "cat_001"
  name: "Laptop"
  parentId: null
  
  Category 1.1:
    id: "cat_002"
    name: "Laptop Gaming"
    parentId: "cat_001"
    
  Category 1.2:
    id: "cat_003"
    name: "Laptop Văn phòng"
    parentId: "cat_001"
```

---

## 📊 SƠ ĐỒ QUAN HỆ TỔNG QUAN

```
Brand (1) ─────────────┬──> Product (N) ──> ProductVariant (N)
                       │          
                       └──> WarrantyPolicy (N)

Category (1) ──────────> Product (N)
```

---

## 🎯 CÁC VẤN ĐỀ CẦN LƯU Ý

### 1. **Vấn đề về kiểu dữ liệu `isActive`**
❌ **Hiện tại:** `String` ("active", "inactive")  
✅ **Nên dùng:** `Boolean` (true, false)

**Lý do:**
- Query nhanh hơn
- Tránh lỗi typo ("Active", "ACTIVE", "actve"...)
- Rõ ràng hơn về ý nghĩa

### 2. **Thiếu validation và constraints**
Nên thêm:
- `@NotNull`, `@NotBlank` cho các trường bắt buộc
- `@Min(0)` cho `stockQty`, `extraPrice`
- `@Email` nếu có trường email
- `@Pattern` cho định dạng đặc biệt

### 3. **Index để tối ưu query**
Nên tạo index cho:
- `ProductVariant.productId` (query by product)
- `ProductVariantOption.productVariantId` (query configurations)
- `WarrantyPolicy.brandId` (query warranties by brand)
- `VariantOption.variantId` (query options by variant)

### 4. **Thiếu soft delete**
Nên thêm trường `deletedAt: LocalDateTime` để:
- Không xóa vật lý dữ liệu
- Có thể khôi phục
- Giữ lịch sử cho báo cáo

### 5. **Audit fields**
Nên thêm:
- `createdBy: String` - Ai tạo
- `updatedBy: String` - Ai cập nhật

---

## 📝 KẾT LUẬN

Hệ thống document của bạn đã được thiết kế khá tốt để hỗ trợ:
✅ Quản lý sản phẩm đa biến thể  
✅ Cấu hình thuộc tính linh hoạt  
✅ Nhiều gói bảo hành  
✅ Cây danh mục đa cấp  

**Điểm mạnh:**
- Tách biệt rõ ràng giữa Product (master) và ProductVariant (SKU)
- Hỗ trợ thuộc tính động thông qua Variant/VariantOption
- Linh hoạt trong việc gán bảo hành

**Cần cải thiện:**
- Đổi `isActive` từ String sang Boolean
- Thêm validation annotations
- Tạo thêm indexes
- Implement soft delete
- Thêm audit fields

