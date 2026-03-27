package sum25.vohoangtrung.productservice.dto.pcbuild;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PcBuildCartItemRequest {
    private Integer cartId;
    private String productVariantId;
    private String pcBuildId;
    private Integer quantity;
    private BigDecimal unitPriceSnapshot;
}
