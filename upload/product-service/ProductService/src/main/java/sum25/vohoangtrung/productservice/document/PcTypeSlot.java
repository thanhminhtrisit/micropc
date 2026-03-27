package sum25.vohoangtrung.productservice.document;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "pc_type_slots")
public class PcTypeSlot extends AbstractEntity {

    private String pcTypeId;

    private String slotCode;

    private String slotName;

    private Integer minQty;

    private Integer maxQty;

    private Boolean isRequired;

    private Integer sortOrder;

    @DocumentReference(lazy = true)
    private List<Category> categories;

    private Boolean isActive;

}
