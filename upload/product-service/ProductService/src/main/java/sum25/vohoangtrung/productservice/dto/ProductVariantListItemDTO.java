package sum25.vohoangtrung.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import sum25.vohoangtrung.productservice.document.ProductVariant;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariantListItemDTO {
    private ProductVariant variant;
    private String productThumbnail;
    private List<String> productImages;
}

