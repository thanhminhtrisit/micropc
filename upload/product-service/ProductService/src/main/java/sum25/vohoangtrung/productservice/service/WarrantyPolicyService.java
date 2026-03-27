package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.document.WarrantyPolicy;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface WarrantyPolicyService {
    WarrantyPolicy create(WarrantyPolicy wp);
    Optional<WarrantyPolicy> getById(String id);
    List<WarrantyPolicy> getAll();
    Page<WarrantyPolicy> getAllAdmin(String search, Pageable pageable);
    Optional<WarrantyPolicy> update(String id, WarrantyPolicy wp);
    List<WarrantyPolicy> findByBrandId(String brandId);
    boolean delete(String id);
}
