package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.document.VariantOption;

import java.util.List;
import java.util.Map;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariantDetailDTO {
    // === Flat ProductVariant fields ===
    private String variantId;
    private String productId;

    // Combined name: productName + " - " + sku
    private String name;
    private String productName;
    private String sku;
    private String barcode;

    private BigDecimal price;
    private BigDecimal compareAtPrice;
    private Integer stockQty;
    private Boolean isActive;

    private String thumbnailUrl;
    private List<String> images;

    // === Warranty ===
    private String warrantyPolicy;

    private Instant createdAt;
    private Instant updatedAt;

    // === Grouped variant configurations (e.g., "RAM", "Color") ===
    private Map<String, List<VariantOption>> optionsByVariant;
    private Map<String, Integer> optionCounts;
}
