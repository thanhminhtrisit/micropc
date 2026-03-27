package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.dto.BrandDTO;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface BrandService {
    List<BrandDTO> getAllBrands();
    Page<BrandDTO> getAllAdmin(String search, Pageable pageable);
    BrandDTO getBrandById(String id);
    BrandDTO getBrandBySlug(String slug);
    BrandDTO createBrand(BrandDTO brandDTO);
    BrandDTO updateBrand(String id, BrandDTO brandDTO);
    void deleteBrand(String id);
}
