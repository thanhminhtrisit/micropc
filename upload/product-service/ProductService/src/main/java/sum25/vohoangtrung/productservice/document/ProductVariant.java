package sum25.vohoangtrung.productservice.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;


import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;

@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "product_variants")
public class ProductVariant extends AbstractEntity {

    private String productId;

    private String sku;

    private String barcode;

    private BigDecimal price;

    private BigDecimal compareAtPrice; //discord

    private Integer stockQty;

    private Image image;

    @Builder.Default
    private Integer reservedQty = 0;

    private Boolean isActive;
}