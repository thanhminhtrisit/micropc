package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariantFilterRequest {
    private List<String> productIds;
    private List<String> brandIds;
    private List<String> variantOptionIds;
    private String categorySlug;
    private Boolean isActive;
    // pagination is provided by Spring Pageable (controller-level)
}
