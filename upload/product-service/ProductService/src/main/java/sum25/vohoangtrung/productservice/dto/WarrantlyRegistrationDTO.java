package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WarrantlyRegistrationDTO {
    private String id;
    private String customerPhone;
    private String serialNumber;
    private String productVariantId;
    private String warrantyPolicyId;
    private String warrantyPolicyName;
    private LocalDateTime activationDate;
    private LocalDateTime expirationDate;
    private String status;
    private Instant createdAt;
    private Instant updatedAt;
}
