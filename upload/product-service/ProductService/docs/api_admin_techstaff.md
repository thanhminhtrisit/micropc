# API Documentation for Admin & Tech Staff (Build PC)

## 🌟 1. ADMIN APIs (Product Management)

### 1.1. Brands (`/api/v1/brands`)
- **GET /api/v1/brands**: Lấy danh sách tất cả Brand.
- **GET /api/v1/brands/admin**: Lấy danh sách Brand dành cho Admin (có phân trang, tìm kiếm).
  - **Query Params**: `search` (string), `page` (int), `size` (int), `sort` (string)
  - **Response**: `Page<BrandDTO>`
  - **Response**: `List<BrandDTO>` (Legacy)
    ```json
    [
      {
        "id": "string",
        "name": "string",
        "slug": "string"
      }
    ]
    ```
- **GET /api/v1/brands/{id}**: Lấy Brand theo ID.
- **GET /api/v1/brands/slug/{slug}**: Lấy Brand theo Slug.
- **POST /api/v1/brands**: Tạo mới Brand.
  - **Request Body**:
    ```json
    {
      "name": "string (max 50 chars, required)"
    }
    ```
  - **Response**: `BrandDTO`
- **PUT /api/v1/brands/{id}**: Cập nhật Brand.
  - **Request Body**: `BrandDTO`
  - **Response**: `BrandDTO`
- **DELETE /api/v1/brands/{id}**: Xóa Brand.

### 1.2. Categories (`/api/v1/categories`)
- **GET /api/v1/categories**: Lấy danh sách Category.
- **GET /api/v1/categories/admin**: Lấy danh sách Category dành cho Admin (kèm filter, phân trang, tìm kiếm).
  - **Query Params**: `search` (string), `isActive` (boolean), `parentId` (string), `page` (int), `size` (int), `sort` (string)
  - **Response**: `Page<CategoryDTO>`
  - **Response**: `List<CategoryDTO>` (Legacy)
    ```json
    [
      {
        "id": "string",
        "name": "string",
        "slug": "string",
        "parentId": "string (nullable)",
        "isActive": true
      }
    ]
    ```
- **GET /api/v1/categories/{id}**: Lấy Category theo ID.
- **GET /api/v1/categories/slug/{slug}**: Lấy Category theo Slug.
- **GET /api/v1/categories/parent/{parentId}**: Lấy danh sách sub-category.
- **GET /api/v1/categories/root**: Lấy danh sách root category (không có parent).
- **POST /api/v1/categories**: Tạo mới Category.
  - **Request Body**: `CategoryDTO`
- **PUT /api/v1/categories/{id}**: Cập nhật Category.
  - **Request Body**: `CategoryDTO`
- **DELETE /api/v1/categories/{id}**: Xóa Category.

### 1.3. Products (`/api/v1/products`)
- **GET /api/v1/products**: Lấy danh sách Product.
- **GET /api/v1/products/admin**: Lấy danh sách Product dành cho Admin.
  - **Query Params**: `search` (string), `isActive` (boolean), `categoryId` (string), `brandId` (string), `page` (int), `size` (int), `sort` (string)
  - **Response**: `Page<ProductDTO>`
  - **Response**: `List<ProductDTO>` (Legacy)
    ```json
    [
      {
        "id": "string",
        "categoryId": "string",
        "brandId": "string",
        "parentId": "string",
        "name": "string",
        "slug": "string",
        "description": "string",
        "thumbnailUrl": "string",
        "images": ["string"],
        "isActive": true
      }
    ]
    ```
- **GET /api/v1/products/{id}**: Lấy product theo ID.
- **GET /api/v1/products/slug/{slug}**: Lấy product theo Slug.
- **GET /api/v1/products/category/{categoryId}**: Lấy danh sách product thuộc category.
- **GET /api/v1/products/brand/{brandId}**: Lấy danh sách product thuộc brand.
- **GET /api/v1/products/active**: Lấy danh sách active product.
- **POST /api/v1/products**: Tạo mới Product.
  - **Request Body**: `ProductDTO`
- **PUT /api/v1/products/{id}**: Cập nhật Product.
  - **Request Body**: `ProductDTO`
- **DELETE /api/v1/products/{id}**: Xóa Product.

### 1.4. Product Variants (`/api/v1/product-variants`)
- **GET /api/v1/product-variants**: Lấy danh sách Product Variant (có filter và pagination qua POST /filter hoặc qua RequestParam).
- **GET /api/v1/product-variants/admin**: Lấy danh sách Product Variant dành cho Admin.
  - **Query Params**: `search` (theo sku hoặc barcode), `isActive` (boolean), `productId` (string), `page` (int), `size` (int), `sort` (string)
  - **Response**: `Page<ProductVariantListItemDTO>`
- **GET /api/v1/product-variants/{id}**: Lấy chi tiết Product Variant.
  - **Response**: `ProductVariantDetailDTO`
- **POST /api/v1/product-variants/{id}/variant-options**: Gán một danh sách `VariantOption` vào `ProductVariant`.
  - **Request Body**: `["variantOptionId1", "variantOptionId2", ...]`
  - **Response**: `List<ProductVariantOption>` (trả về danh sách mapping sau khi tạo thành công).
- **POST /api/v1/product-variants/filter**: Lọc danh sách biến thể.
  - **Request Body**: `ProductVariantFilterRequest`
    ```json
    {
       "productIds": ["string"],
       "brandIds": ["string"],
       "variantOptionIds": ["string"],
       "isActive": true
    }
    ```
  - **Response**: `ProductVariantListResponse` (có phân trang page, size, total).
- **POST /api/v1/product-variants**: Tạo mới Product Variant.
- **PUT /api/v1/product-variants/{id}**: Cập nhật Product Variant (giá, qty, status).
- **PATCH /api/v1/product-variants/{id}/status**: Bật/tắt kinh doanh.
  - **Request Body**: `{"isActive": "true/false"}`
- **DELETE /api/v1/product-variants/{id}**: Xóa.

### 1.5. Variants - Thuộc tính (`/api/v1/variants`)
(Ví dụ: RAM, Color)
- **GET /api/v1/variants**: Lấy tất cả thuộc tính.
- **GET /api/v1/variants/admin**: Lấy danh sách thuộc tính dành cho Admin.
  - **Query Params**: `search` (string), `page` (int), `size` (int), `sort` (string)
  - **Response**: `Page<Variant>`
- **POST /api/v1/variants**: Tạo mới.
- **PUT /api/v1/variants/{id}**: Cập nhật.
- **DELETE /api/v1/variants/{id}**: Xóa.

### 1.6. Variant Options - Giá trị thuộc tính (`/api/v1/variant-options`)
(Ví dụ: 8GB, 16GB, Đỏ, Xanh)
- **GET /api/v1/variant-options?variantId={id}**: Lấy danh sách option theo loại.
- **GET /api/v1/variant-options/admin**: Lấy danh sách option dành cho Admin.
  - **Query Params**: `search` (string), `variantId` (string), `page` (int), `size` (int), `sort` (string)
  - **Response**: `Page<VariantOption>`
- **POST /api/v1/variant-options**: Tạo mới.
- **PUT /api/v1/variant-options/{id}**: Cập nhật.
- **DELETE /api/v1/variant-options/{id}**: Xóa.

### 1.7. Product Variant Options (`/api/v1/product-variant-options`)
- **GET /api/v1/product-variant-options**: Lấy tất cả mapping.
- **GET /api/v1/product-variant-options/admin**: Lấy danh sách phân trang (dành cho Admin).
  - **Query Params**: `productVariantId` (string), `variantOptionId` (string), `page` (int), `size` (int), `sort` (string)
  - **Response**: `Page<ProductVariantOption>`
- **POST /api/v1/product-variant-options**: Tạo mới mapping.
- **PUT /api/v1/product-variant-options/{id}**: Cập nhật mapping.
- **DELETE /api/v1/product-variant-options/{id}**: Xóa.

Các API dành cho luồng Build PC do Tech Staff hoặc User thực hiện.

### 2.1. Lấy danh sách loại PC (PC Types)
- **Endpoint**: `GET /api/v1/pc-builds/types`
- **Description**: Lấy tất cả các loại PC có thể build (Gaming, Văn phòng, Đồ họa,...).
- **Response Body**:
  ```json
  [
    {
      "id": "string",
      "code": "string",
      "name": "string",
      "description": "string",
      "createdAt": "date",
      "updatedAt": "date"
    }
  ]
  ```

### 2.2. Lấy cấu hình Slot của loại PC (PC Type Slots)
- **Endpoint**: `GET /api/v1/pc-builds/types/{typeId}/slots`
- **Description**: Lấy danh sách các khe cắm linh kiện (CPU, RAM, Mainboard...) bắt buộc / tùy chọn của một loại PC cụ thể.
- **Response Body**:
  ```json
  [
    {
      "id": "string",
      "pcTypeId": "string",
      "slotCode": "string",
      "slotName": "string",
      "minQty": 1,
      "maxQty": 4,
      "isRequired": true,
      "sortOrder": 1,
      "categories": [
        {
          "id": "string",
          "name": "string"
        }
      ]
    }
  ]
  ```

### 2.3. Gợi ý Build PC bằng AI (Suggest PC Build)
- **Endpoint**: `POST /api/v1/pc-builds/suggest-ai`
- **Description**: Gửi yêu cầu Build PC để AI gợi ý tự động (dành cho Tech Staff tư vấn hoặc tư động hóa).
- **Request Body**:
  ```json
  {
    "type": "Gaming / Office ...", // Bắt buộc
    "budget": 20000000,            // Bắt buộc (tối thiểu 1,000,000)
    "note": "string (Tuỳ chọn)"
  }
  ```
- **Response Body**:
  ```json
  {
    "reasoning": "string (Lý do chọn cấu hình này)",
    "totalPrice": 20000000,
    "components": [
      {
        "categoryId": "string",
        "variantId": "string"
      }
    ]
  }
  ```

### 2.4. Lưu cấu hình PC vào Giỏ Hàng (Save Build to Cart)
- **Endpoint**: `POST /api/v1/pc-builds/cart`
- **Header**: `X-User-Id` (Optional, default = "guest")
- **Description**: Xác nhận lưu cấu hình PC Build đã chọn vào giỏ hàng.
- **Request Body**:
  ```json
  {
    "pcTypeId": "string (Bắt buộc)",
    "name": "string",
    "description": "string",
    "selectedVariants": [
      {
        "pcTypeSlotId": "string (Bắt buộc)",
        "productVariantId": "string (Bắt buộc)",
        "quantity": 1
      }
    ]
  }
  ```
- **Response**: `PcBuild` object (Dữ liệu đã lưu thành công bao gồm tổng kết từng component đã map thành object gốc).
