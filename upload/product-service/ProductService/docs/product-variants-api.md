# Product Variants API — Tài liệu dành cho Frontend

Tài liệu này mô tả các endpoint liên quan đến `product-variants` trong project, từ request tới response thực tế (kể cả lớp wrapper `ApiResponse`) và gợi ý cách hiển thị dữ liệu trên trang web.

Lưu ý chung về response wrapper
- Toàn bộ response của controller được annotate bằng `@RestResponse`, nên body thực tế trả về sẽ được bọc vào `ApiResponse<T>` với cấu trúc JSON như sau:

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Success",
  "data": { /* payload */ }
}
```

- `statusCode`: HTTP status (nếu có).
- `success`: boolean (true khi statusCode trong 2xx).
- `message`: thông báo (thành công/thất bại / validation message).
- `data`: payload thực tế (object, array, null).

Trong ví dụ dưới đây, "Response (wrapper)" sẽ hiển thị cấu trúc `ApiResponse` và phần `data` mô tả payload nội dung cần dùng ở frontend.

---

## 1) List product variants
- Method: GET
- Path: `/api/v1/product-variants`
- Query params (tùy chọn):
  - `productId` (string) — lọc theo product
  - `isActive` (string) — "true"/"false"
  - `page` (int) — default 0
  - `size` (int) — default 20

Request example:
GET /api/v1/product-variants?page=0&size=20&productId=abc123

Response (wrapper):
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Success",
  "data": [
    {
      "id": "pv1",
      "productId": "abc123",
      "sku": "SKU-001",
      "price": 1000000,
      "compareAtPrice": 1200000,
      "stockQty": 10,
      "isActive": true,
      "productThumbnail": "https://cdn.example.com/products/abc123/thumb.jpg",
      "productImages": [
        "https://cdn.example.com/products/abc123/1.jpg",
        "https://cdn.example.com/products/abc123/2.jpg"
      ]
      // ...other fields of ProductVariant if needed
    }
  ]
}
```

Frontend display suggestions:
- Show as a paginated list/grid with each row/card combining variant + product media.
  - Card layout: Left = thumbnail (use `productThumbnail` or first `productImages`), Right = variant info: SKU, price, stock, quick option badges.
- Table layout: add a small thumbnail column using `productThumbnail`.
- Use `productImages` for product gallery on product detail or variant quick view.
- Quick filters on top: product selector, active toggle, search by SKU.

---

## 2) Get product variant detail (kèm tất cả variant_options)
- Method: GET
- Path: `/api/v1/product-variants/{id}`
- Path param: `id` = productVariantId

Purpose: trả về chi tiết 1 `ProductVariant` kèm tất cả các `VariantOption` liên quan, nhóm theo `Variant` (ví dụ: RAM, Color) và số lượng option cho mỗi loại. Đồng thời trả kèm `productThumbnail` và `productImages` để frontend hiển thị gallery/preview.

Response (wrapper) — ví dụ:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Success",
  "data": {
    "variant": {
      "id": "pv1",
      "productId": "p1",
      "sku": "SKU-123",
      "price": 1500000,
      "stockQty": 5,
      "isActive": true
    },
    "optionsByVariant": {
      "RAM": [
        { "id": "vo1", "variantId": "v_ram", "value": "8GB" },
        { "id": "vo2", "variantId": "v_ram", "value": "16GB" }
      ],
      "Color": [
        { "id": "vo10", "variantId": "v_color", "value": "Black" },
        { "id": "vo11", "variantId": "v_color", "value": "Silver" }
      ]
    },
    "optionCounts": {
      "RAM": 2,
      "Color": 2
    },
    "productThumbnail": "https://cdn.example.com/products/p1/thumb.jpg",
    "productImages": [
      "https://cdn.example.com/products/p1/1.jpg",
      "https://cdn.example.com/products/p1/2.jpg",
      "https://cdn.example.com/products/p1/3.jpg"
    ]
  }
}
```

Frontend display suggestions (product detail page):
- Top: variant basic info (SKU, price, compareAtPrice, stock, status) and a gallery using `productImages` (large view) + `productThumbnail` as fallback/primary.
- Middle: "Cấu hình" section showing grouped options:
  - For each group (RAM, Color, ...), render as a horizontal list or a select control:
    - RAM: show as selectable chips or dropdown (8GB, 16GB), with count displayed in group header: "RAM (2)".
    - Color: render color swatches with the `value` text and a color preview (if you store color hex elsewhere).
- Bottom: actions: Add to cart (with selected options), Compare, Add warranty.
- Show a compact summary: selected options, expected price, available stock.
- If `optionCounts` shows 0 for a particular type, hide the group or disable the selection UI.

UX hints:
- If there are multiple option groups, show them in a left column (selectors) and a right column with variant preview and price.
- For mobile: stack groups vertically, use accordions per group.

---

## 3) Get variant configurations (raw links)
- Method: GET
- Path: `/api/v1/product-variants/{id}/configurations`
- Response (wrapper). `data` is list of `ProductVariantOption` objects that link a productVariantId -> variantOptionId.

Response example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Success",
  "data": [
    { "id": "pvo1", "productVariantId": "pv1", "variantOptionId": "vo1" },
    { "id": "pvo2", "productVariantId": "pv1", "variantOptionId": "vo2" }
  ]
}
```

Frontend:
- Internal use: this endpoint returns raw relations — dùng để sync UI state hoặc debug mapping.
- Not usually shown directly to users.

---

## 4) Get warranties for a variant
- Method: GET
- Path: `/api/v1/product-variants/{id}/warranties`
- Response `data`: list of `ProductWarrantyPolicy` objects

Frontend:
- Show list of warranty packages with name, extraPrice, duration.
- Allow selecting a warranty in the product detail or cart flow.

---

## 5) Assign warranty to variant
- Method: POST
- Path: `/api/v1/product-variants/{id}/warranties`
- Body: `ProductWarrantyPolicy` (example):
```json
{
  "name": "Extended 2 years",
  "extraPrice": 200000,
  "durationMonths": 24
}
```
- Response: created `ProductWarrantyPolicy` in `data` with Location header.

Frontend: after create, refresh warranty list and show toast success with `message` from wrapper.

---

## 6) Set default warranty for variant
- Method: PATCH
- Path: `/api/v1/product-variants/{id}/warranties/default`
- Body: { "warrantyPolicyId": "..." }
- Response: 200 OK with updated default (or 204/empty depending implementation).

Frontend: provide a radio or "Set default" action in the warranty list.

---

## 7) Create product variant
- Method: POST
- Path: `/api/v1/product-variants`
- Body: `ProductVariant` JSON (example):
```json
{
  "productId": "p1",
  "sku": "SKU-NEW",
  "price": 900000,
  "compareAtPrice": 1000000,
  "stockQty": 50,
  "isActive": true
}
```
- Response: 201 Created, `data` contains created `ProductVariant`.

Frontend: use in admin create form. On success, redirect to variant detail page and display success message from `message`.

---

## 8) Update product variant
- Method: PUT
- Path: `/api/v1/product-variants/{id}`
- Body: full `ProductVariant` object with updated fields.
- Response: 200 OK with updated variant in `data`.

Frontend: Edit form should prefill current values (GET detail), show validation errors returned as 400 with `data` explaining fields (validation handler returns ApiResponse with data = map of field -> message). Example validation response:
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Validation failed",
  "data": { "price": "must be positive", "sku": "required" }
}
```

UX: map these validation messages to form inputs.

---

## 9) Toggle variant active status
- Method: PATCH
- Path: `/api/v1/product-variants/{id}/status`
- Body: { "isActive": "true" }
- Response: updated `ProductVariant` in `data`.

Frontend: a toggle switch in list/detail; on toggle show optimistic UI then update from response.

---

## 10) Search variants by SKU or barcode
- Method: GET
- Path: `/api/v1/product-variants/search`
- Query: `sku` or `barcode`
- Response: list of matching `ProductVariant` in `data`.

Frontend: implement autocomplete search; show SKU, product name, price in dropdown suggestions.

---

## 11) Bulk check stock
- Method: GET
- Path: `/api/v1/product-variants/check-stock`
- Query: `variantIds` (multiple)
- Response: `data` is a map of variantId -> quantity

Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Success",
  "data": { "pv1": 5, "pv2": 0 }
}
```

Frontend: used in cart/checkout to validate availability. Display unavailable variants with "Out of stock" and prevent checkout if required.

---

## 12) Compare variants
- Method: GET
- Path: `/api/v1/product-variants/compare`
- Query: `variantIds` (list of 2-3 ids)
- Response: list of comparison rows in `data` (keyed by property)

Example `data`:
```json
[
  { "property": "Price", "values": [1000000, 1500000] },
  { "property": "RAM", "values": ["8GB", "16GB"] }
]
```

Frontend: render a comparison table with properties down the left and variants across top columns. Highlight differences.

---

## 13) Delete product variant
- Method: DELETE
- Path: `/api/v1/product-variants/{id}`
- Response: 204 No Content (or 200 with wrapper) depending on implementation.

Frontend: confirm modal before delete, then remove from list and show toast message.

---

## Error handling & validation responses
- Error responses use the same `ApiResponse` wrapper with `success: false` and `statusCode` non-2xx.
- Validation errors (example from controller advice) return `data` as a map of field -> error message. Frontend should look for `success:false` and show `message` and/or field-level messages from `data`.

Example:
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Validation failed",
  "data": { "sku": "SKU is required" }
}
```

---

## Implementation tips for frontend developers
- Always check `success` before reading `data`. If `success` is false, show `message` and inspect `data` for details.
- For lists, implement pagination if backend supports it later — the current API returns all results; consider server-side pagination in the future.
- For variant options, prefer calling `GET /api/v1/product-variants/{id}` (the detailed endpoint) — nó trả `optionsByVariant` đã group sẵn, rất thuận tiện cho UI.
- When showing configuration selectors, pre-select the first option or the default option; if the variant has default warranty, show it on detail page.
- Keep an aggregated `availability` check using `check-stock` before checkout.

---

## Files liên quan (code reference)
- Controller: `src/main/java/.../controller/ProductVariantController.java`
- DTO wrapper: `src/main/java/.../dto/ApiResponse.java`
- Detail DTO: `src/main/java/.../dto/ProductVariantDetailDTO.java`
- Repositories/services: `ProductVariantService`, `ProductVariantOptionService`, `VariantOptionService`, `VariantService`, `ProductWarrantyPolicyService`.

---

Nếu bạn muốn, tôi có thể:
- Mở rộng tài liệu cho toàn bộ API (Products, Categories, Brands, Warranty, v.v.) thay vì chỉ `product-variants`.
- Thêm ví dụ curl / axios cho từng endpoint.
- Thêm mock JSON files ở `docs/` để frontend dev có thể dùng trực tiếp.

Bạn muốn tôi bổ sung phần nào tiếp theo?
