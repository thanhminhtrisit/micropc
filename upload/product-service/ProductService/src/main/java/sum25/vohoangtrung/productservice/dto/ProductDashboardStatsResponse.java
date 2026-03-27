package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductDashboardStatsResponse {
    
    private Long totalProducts;
    private Long inStock;
    private Long lowStock;
    private Long outOfStock;
}
