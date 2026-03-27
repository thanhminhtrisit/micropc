package sum25.vohoangtrung.productservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockReserveResponse {
    private boolean success;
    private String transactionId;
    private String failReason;
}
