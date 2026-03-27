package sum25.vohoangtrung.productservice.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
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
@Document(collection = "product_variant_options")
public class ProductVariantOption extends AbstractEntity {

    private String productVariantId;

    private String variantOptionId;
}