package sum25.vohoangtrung.productservice.document;

import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "products")
public class Product extends AbstractEntity {

    private String categoryId;
    
    private String brandId;
    
    private String parentId;

    private String name;
    
    @Indexed(unique = true)
    private String slug;
    
    private String description;
    
    private Image thumbnail;
    
    private List<Image> images;

    private List<String> installmentPlanIds;
    private Boolean isActive;
}
