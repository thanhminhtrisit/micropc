package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventoryIntakeDTO {
    // Step 1: Product Info
    private String productName;
    private String productSlug;
    private String categoryId;
    private String brandId;
    private String description;
    private String thumbnailUrl;
    private Boolean isActive;

    // Step 2: Variant Info
    private String sku;
    private String barcode;
    private BigDecimal price;
    private Integer stockQty;

    // Step 3: Serial Numbers
    private List<String> serialNumbers;
}
