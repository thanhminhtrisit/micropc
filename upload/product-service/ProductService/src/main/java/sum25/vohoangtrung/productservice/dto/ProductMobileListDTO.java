package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductMobileListDTO {
    private String id;             // Variant ID
    private String productName;
    private String variantName;    // e.g. "Space Gray, 256GB"
    private String sku;
    private BigDecimal price;
    private Integer stockQty;
    private String thumbnailUrl;
}
