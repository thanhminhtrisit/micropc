package sum25.vohoangtrung.productservice.document;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;

@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "pc_builds")
public class PcBuild extends AbstractEntity {

    private String userId;

    private String pcTypeId;

    private String name;

    private String description;
    
    private String staffId;

    private String staffName;

    private String assignedBy;

    private java.time.Instant claimedAt;

    private PcBuildStatus status;

    private BigDecimal totalEstimated;

}
