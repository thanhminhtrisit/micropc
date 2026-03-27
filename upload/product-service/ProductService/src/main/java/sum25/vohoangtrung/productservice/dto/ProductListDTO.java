package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Flat DTO dùng cho trang danh sách sản phẩm (storefront catalog).
 * Gộp tất cả field của ProductVariant + thêm thông tin sản phẩm cần thiết.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductListDTO {

    // === ID fields ===
    private String variantId;       // ID của ProductVariant (dùng làm unique key trong danh sách)
    private String productId;       // ID của Product (dùng để navigate sang trang Detail)

    // === Tên hiển thị (kết hợp từ product.name + sku) ===
    private String name;            // VD: "Dell XPS 15 - DELL-XPS15-I7-32GB-1TB-SILVER"
    private String productName;     // Tên sản phẩm gốc: "Dell XPS 15"
    private String sku;             // Mã SKU: "DELL-XPS15-I7-32GB-1TB-SILVER"
    private String barcode;

    // === Giá ===
    private BigDecimal price;
    private BigDecimal compareAtPrice;

    // === Kho ===
    private Integer stockQty;

    // === Trạng thái ===
    private Boolean isActive;

    // === Ảnh ===
    private String thumbnailUrl;
    private List<String> images;

    // === Warranty ===
    private String warrantyPolicy;

    // === Timestamps (từ AbstractEntity) ===
    private Instant createdAt;
    private Instant updatedAt;
}
