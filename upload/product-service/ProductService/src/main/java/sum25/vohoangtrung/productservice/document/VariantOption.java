package sum25.vohoangtrung.productservice.document;

import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

import org.springframework.data.mongodb.core.mapping.Document;

@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "variant_options")
public class VariantOption extends AbstractEntity {

    private String variantId;

    private String value;

    private Integer sortOrder;

    
}