# Variants & Brands — getAll (filtering)

Tài liệu này mô tả các endpoint liên quan tới `Variant`, `VariantOption`, `Brand` và cách lấy danh sách `product-variants` có hỗ trợ filter/search/pagination dùng cho UI lọc của frontend.

## GET /api/v1/variants
Trả về danh sách các Variant (loại thuộc tính), ví dụ: Color, RAM, CPU.

Query parameters: none

Response example (200):
[
  {
    "id": "64a...",
    "name": "Color",
    "description": "Product color",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]

Usage: gọi endpoint này để đổ dropdown kiểu thuộc tính. Để lấy giá trị cụ thể của một variant (ví dụ: Red, Blue), dùng `GET /api/v1/variant-options` (xem dưới).

---

## GET /api/v1/variant-options
Trả về danh sách `VariantOption` (giá trị cụ thể của một variant), ví dụ: 8GB, 16GB, Red, Blue.

Query parameters:
- `variantId` (optional): nếu có, lọc chỉ trả option cho `variantId` đó (tùy triển khai).

Example requests:
- GET /api/v1/variant-options                     -> trả về tất cả VariantOption
- GET /api/v1/variant-options?variantId=v1         -> trả về chỉ các VariantOption thuộc Variant có id = v1

Response example (200):
[
  {
    "id": "vo1",
    "variantId": "v1",
    "value": "8GB"
  },
  {
    "id": "vo2",
    "variantId": "v1",
    "value": "16GB"
  }
]

Usage: gọi endpoint này để hiển thị các giá trị option trong UI filter; frontend có thể gửi `variantOptionIds` (nhiều giá trị) vào API product-variants để lọc.

---

## GET /api/v1/brands
Trả về danh sách Brand (dùng để build filter theo thương hiệu).

Query parameters: none

Response example (200):
[
  {
    "id": "b1",
    "name": "Brand A",
    "slug": "brand-a"
  }
]

Usage: gọi endpoint này để đổ dropdown brand.

---

## GET /api/v1/product-variants (single GET for filtering + search + pageable)
Đây là endpoint duy nhất để lấy danh sách product variants phục vụ UI lọc và trang kết quả. Nó hỗ trợ:
- filter theo `productIds` (nhiều id), `brandIds` (nhiều id), `variantOptionIds` (nhiều id), `isActive`;
- search theo `name`, `brand`, `model`, `category` (chuỗi tìm kiếm, partial match);
- phân trang bằng Spring Data `Pageable` (query params `page`, `size`, `sort`);
- kết hợp các điều kiện theo logic AND (các nhóm điều kiện kết hợp bằng AND; trong mỗi nhóm nhiều giá trị thường xử lý theo OR nếu hợp lý).

Endpoint: GET /api/v1/product-variants

Query parameters (tất cả optional):
- `productIds` (repeatable): danh sách product id, ví dụ `?productIds=prod1&productIds=prod2`.
- `brandIds` (repeatable): danh sách brand id, ví dụ `?brandIds=b1&brandIds=b2`.
- `variantOptionIds` (repeatable): danh sách variant option id, ví dụ `?variantOptionIds=vo1&variantOptionIds=vo2`.
- `isActive`: `true` hoặc `false`.

Search params (partial / case-insensitive matching recommended):
- `name`: tên sản phẩm (ví dụ: `Dell XPS 13 9310`).
- `brand`: tên hãng (ví dụ: `Dell`, `Asus`, `Lenovo`).
- `model`: model cụ thể (ví dụ: `XPS 13`, `TUF F15`).
- `category`: category name (ví dụ: `Laptop gaming`, `Văn phòng`).

Pagination / Sorting (Spring Data conventions):
- `page` (integer, zero-based) — mặc định `0`.
- `size` (integer) — mặc định `20`.
- `sort` (repeatable) — ví dụ `?sort=price,asc&sort=sku,desc`.

Sorting by price (common UI needs):
- `?sort=price,asc`  => price low -> high (tăng dần)
- `?sort=price,desc` => price high -> low (giảm dần)

Behavior/priority (server-side recommended implementation):
1. Nếu `productIds` được cung cấp -> giới hạn variants thuộc các productId đó.
2. Else nếu `brandIds` được cung cấp -> lookup products thuộc brandIds (productRepository.findByBrandId) -> lấy productIds.
3. Nếu `variantOptionIds` được cung cấp -> lookup `product_variant_options` để thu `productVariantId` liên quan; điều này áp dụng như một filter (variant phải chứa ít nhất một variantOption trong danh sách).
4. Áp các search text (`name`, `brand`, `model`, `category`) như partial match (contains) trên các trường tương ứng (thông thường lookup trên collection `products` khi cần thông tin product name/brand/model/category).
5. Áp `isActive` nếu có.
6. Delegate pagination/sorting cho DB (sử dụng `Pageable`) khi có thể; nếu cần kết hợp điều kiện phức tạp (ví dụ join product_variant_options), dùng aggregation hoặc trả `PageImpl` từ kết quả đã lọc.

Kết hợp điều kiện: toàn bộ điều kiện kết hợp bằng AND; trong các param dạng list (vd brandIds, variantOptionIds, productIds) các giá trị trong danh sách được xử lý theo OR.

Example requests:
- GET /api/v1/product-variants?page=0&size=20
- GET /api/v1/product-variants?name=Dell&brand=Dell&model=XPS&category=Văn%20phòng&page=0&size=10&sort=price,asc
- GET /api/v1/product-variants?brandIds=b1&brandIds=b2&variantOptionIds=vo1&isActive=true&page=0&size=10
- GET /api/v1/product-variants?variantOptionIds=vo1&variantOptionIds=vo2&name=Gaming&page=1&size=24&sort=price,desc

Note about sorting and POST /filter:
- The `sort` parameter is part of Spring Data `Pageable` query parameters (not the JSON body). You can pass sorting via the query string in both the GET and POST (filter) endpoints.

Examples showing `sort` usage:
- GET /api/v1/product-variants?page=0&size=20&sort=price,asc  -> sort by price low->high
- GET /api/v1/product-variants?page=0&size=20&sort=price,desc -> sort by price high->low

- POST /api/v1/product-variants/filter?page=0&size=20&sort=price,asc
  Body (JSON):
  {
    "productIds": ["p1","p2"],
    "brandIds": ["b1"],
    "variantOptionIds": ["vo1","vo2"],
    "isActive": true
  }

  This will apply the filter from the JSON body and apply sorting/pagination from the query params.

---

## `ProductVariantListItemDTO` (shape)
Khi gọi GET /api/v1/product-variants, mỗi item trả về dưới dạng `ProductVariantListItemDTO` gồm các trường sau (đã có trong codebase):

- `variant` (object) — document `ProductVariant` đầy đủ, ví dụ:
  - `id`: string
  - `productId`: string
  - `sku`: string
  - `barcode`: string
  - `price`: number
  - `compareAtPrice`: number
  - `stockQty`: integer
  - `isActive`: boolean
  - `createdAt`, `updatedAt`
- `productThumbnail` (string | null) — url thumbnail của product nếu có
- `productImages` (array[string] | null) — array các url ảnh của product nếu có

Response example (Page wrapper):
{
  "content": [
    {
      "variant": {
        "id": "pv1",
        "productId": "p1",
        "sku": "D-XPS13-9310-16GB",
        "barcode": "1234567890",
        "price": 1299.99,
        "compareAtPrice": 1399.99,
        "stockQty": 10,
        "isActive": true,
        "createdAt": "2025-01-01T...",
        "updatedAt": "2025-01-02T..."
      },
      "productThumbnail": "https://cdn.example.com/p1/thumb.jpg",
      "productImages": ["https://cdn.example.com/p1/1.jpg", "https://cdn.example.com/p1/2.jpg"]
    }
  ],
  "pageable": { "pageNumber": 0, "pageSize": 10, "offset": 0, ... },
  "totalElements": 123,
  "totalPages": 13,
  "last": false,
  "first": true
}

Notes:
- Nếu frontend cần hiển thị brand/model/category hoặc hiển thị filter UI dựa trên tên, frontend nên fetch product details (product service) hoặc server có thể enrich DTO để trả thêm `productName`, `brandName`, `model`, `category` trong `ProductVariantListItemDTO` (tùy yêu cầu). Hiện DTO mặc định đã trả thumbnail/images.

---

## Best practices & performance
- Nếu dataset lớn hoặc filter kết hợp phức tạp (brandIds + variantOptionIds + text search), nên implement server-side bằng một trong hai cách:
  - Sử dụng Spring Data repository methods + `Pageable` cho các trường hợp đơn giản (productId in, brandId in).
  - Dùng `MongoTemplate` / aggregation pipeline để làm lookup (`$lookup`) giữa `products`, `product_variants`, `product_variant_options` và áp filter + `$match` + `$facet` để trả `content` và `total` trong một pipeline (hiệu năng tốt, tránh load toàn bộ danh sách vào ứng dụng).

- Search text (`name`, `brand`, `model`, `category`) nên dùng chỉ mục (text index hoặc specific fields index) để tăng tốc truy vấn và trả partial match.

---

Nếu bạn muốn, tôi có thể:
- cài đặt enrichment để `ProductVariantListItemDTO` trả thêm `productName`, `brandName`, `model`, `category` trực tiếp từ product service;
- hoặc chuyển toàn bộ logic lọc + paging sang một `MongoTemplate` aggregation pipeline để tối ưu performance.
