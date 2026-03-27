package sum25.vohoangtrung.productservice.document;

import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "categories")
public class Category extends AbstractEntity {

    private String name;
    
    @Indexed(unique = true)
    private String slug;
    
    private String parentId;

    private Boolean isActive;

}