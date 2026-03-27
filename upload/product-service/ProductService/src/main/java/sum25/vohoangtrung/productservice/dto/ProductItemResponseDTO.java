package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductItemResponseDTO {
    private String id;
    private String productVariantId;
    private String productVariantName;
    private String serialNumber;
    private String status;
    private String orderId;
    private String purchaseOrderId;
    private Instant createdAt;
    private Instant updatedAt;
}
