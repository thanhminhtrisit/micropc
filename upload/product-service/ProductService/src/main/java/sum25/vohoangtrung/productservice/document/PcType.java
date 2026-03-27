package sum25.vohoangtrung.productservice.document;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;

@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "pc_types")
public class PcType extends AbstractEntity {

    private String code;

    private String name;

    private String description;

    private Boolean isActive;

}
