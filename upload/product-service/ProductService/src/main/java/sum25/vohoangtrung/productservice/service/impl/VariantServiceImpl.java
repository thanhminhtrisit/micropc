package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.Variant;
import sum25.vohoangtrung.productservice.repository.VariantRepository;
import sum25.vohoangtrung.productservice.service.VariantService;

import java.time.Instant;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;

@Service
@RequiredArgsConstructor
public class VariantServiceImpl implements VariantService {

    private final VariantRepository variantRepository;
    private final MongoTemplate mongoTemplate;

    @Override
    public Variant create(Variant variant) {
        if (variant.getCreatedAt() == null) {
            variant.setCreatedAt(Instant.now());
        }
        variant.setUpdatedAt(Instant.now());
        return variantRepository.save(variant);
    }

    @Override
    public Optional<Variant> getById(String id) {
        return variantRepository.findById(id);
    }

    @Override
    public List<Variant> getAll() {
        return variantRepository.findAll();
    }

    @Override
    public Page<Variant> getAllAdmin(String search, Pageable pageable) {
        Query query = new Query();

        if (search != null && !search.trim().isEmpty()) {
            query.addCriteria(Criteria.where("name").regex(".*" + search.trim() + ".*", "i"));
        }

        long total = mongoTemplate.count(query, Variant.class);
        query.with(pageable);
        List<Variant> variants = mongoTemplate.find(query, Variant.class);

        return new PageImpl<>(variants, pageable, total);
    }

    @Override
    public Optional<Variant> update(String id, Variant variant) {
        return variantRepository.findById(id).map(existing -> {
            existing.setName(variant.getName());
            existing.setUpdatedAt(Instant.now());
            return variantRepository.save(existing);
        });
    }

    @Override
    public boolean delete(String id) {
        if (!variantRepository.existsById(id)) return false;
        variantRepository.deleteById(id);
        return true;
    }
}
