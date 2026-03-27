package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import sum25.vohoangtrung.productservice.document.VariantOption;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VariantOptionDTO {
    private String id;
    private String variantId;
    private String value;
    private Integer sortOrder;
    private Instant createdAt;
    private Instant updatedAt;
    private Boolean isChose;

    public static VariantOptionDTO fromEntity(VariantOption entity, boolean isChose) {
        return VariantOptionDTO.builder()
                .id(entity.getId())
                .variantId(entity.getVariantId())
                .value(entity.getValue())
                .sortOrder(entity.getSortOrder())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .isChose(isChose)
                .build();
    }
}
