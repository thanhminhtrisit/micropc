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
@Document(collection = "pc_build_items")
public class PcBuildItem extends AbstractEntity {

    private String pcBuildId;

    private String pcTypeSlotId;

    private String productVariantId;

    private Integer quantity;

    private BigDecimal unitPriceSnapshot;

}
