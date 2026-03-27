package sum25.vohoangtrung.productservice.dto.pcbuild;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import sum25.vohoangtrung.productservice.document.PcBuildStatus;
import sum25.vohoangtrung.productservice.document.PcBuildItem;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PcBuildDetailResponse {
    private String id;
    private String userId;
    private String pcTypeId;
    private String name;
    private String description;
    private BigDecimal totalEstimated;
    private PcBuildStatus status;
    private String staffId;
    private String staffName;
    private String assignedBy;
    private Instant claimedAt;
    private Instant createdAt;
    private Instant updatedAt;
    private List<PcBuildItem> items;
}
