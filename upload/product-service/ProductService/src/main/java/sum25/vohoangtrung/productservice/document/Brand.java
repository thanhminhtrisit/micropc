package sum25.vohoangtrung.productservice.document;

import lombok.*;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@SuperBuilder
@Document(collection = "brands")
public class Brand extends AbstractEntity {

    private String name;
    
    @Indexed(unique = true)
    private String slug;
}