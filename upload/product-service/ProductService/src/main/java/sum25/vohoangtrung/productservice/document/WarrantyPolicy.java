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
@Document(collection = "warranty_policies")
public class WarrantyPolicy extends AbstractEntity {

    private String name;

    private Integer durationMonths;

    private String terms;

    private String provider;
    
    private String brandId;
}
