package sum25.vohoangtrung.productservice.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import sum25.vohoangtrung.productservice.dto.ProductItemResponseDTO;

public interface ProductItemService {
    Page<ProductItemResponseDTO> getAll(String search, String status, Pageable pageable);
    String getProductVariantBySN(String serialNumber);
}
