package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.document.Variant;

import java.util.List;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface VariantService {
    Variant create(Variant variant);
    Optional<Variant> getById(String id);
    List<Variant> getAll();
    Page<Variant> getAllAdmin(String search, Pageable pageable);
    Optional<Variant> update(String id, Variant variant);
    boolean delete(String id);
}
