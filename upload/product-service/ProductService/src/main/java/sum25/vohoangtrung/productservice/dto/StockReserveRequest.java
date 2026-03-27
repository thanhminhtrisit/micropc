package sum25.vohoangtrung.productservice.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockReserveRequest {
    private String transactionId;
    private List<ReserveItem> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReserveItem {
        private String variantId;
        private Integer quantity;
    }
}
