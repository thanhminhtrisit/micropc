package sum25.vohoangtrung.productservice.dto.pcbuild;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiPcBuildResponse {

    private String reasoning;
    private BigDecimal totalPrice;
    private List<Component> components;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Component {
        private String categoryId;
        private String variantId;
        private String name;
        private BigDecimal price;
    }
}
