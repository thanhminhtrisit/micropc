package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.ProductVariantOption;
import sum25.vohoangtrung.productservice.repository.ProductVariantOptionRepository;
import sum25.vohoangtrung.productservice.service.ProductVariantOptionService;

import java.util.stream.Collectors;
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
public class ProductVariantOptionServiceImpl implements ProductVariantOptionService {

    private final ProductVariantOptionRepository repository;
    private final MongoTemplate mongoTemplate;

    @Override
    public ProductVariantOption create(ProductVariantOption pvo) {
        return repository.save(pvo);
    }

    @Override
    public Optional<ProductVariantOption> getById(String id) {
        return repository.findById(id);
    }

    @Override
    public List<ProductVariantOption> getAll() {
        return repository.findAll();
    }

    @Override
    public Page<ProductVariantOption> getAllAdmin(String productVariantId, String variantOptionId, Pageable pageable) {
        Query query = new Query();

        if (productVariantId != null && !productVariantId.trim().isEmpty()) {
            query.addCriteria(Criteria.where("productVariantId").is(productVariantId.trim()));
        }
        if (variantOptionId != null && !variantOptionId.trim().isEmpty()) {
            query.addCriteria(Criteria.where("variantOptionId").is(variantOptionId.trim()));
        }

        long total = mongoTemplate.count(query, ProductVariantOption.class);
        query.with(pageable);
        List<ProductVariantOption> options = mongoTemplate.find(query, ProductVariantOption.class);

        return new PageImpl<>(options, pageable, total);
    }

    @Override
    public Optional<ProductVariantOption> update(String id, ProductVariantOption pvo) {
        return repository.findById(id).map(existing -> {
            if (pvo.getProductVariantId() != null) {
                existing.setProductVariantId(pvo.getProductVariantId());
            }
            if (pvo.getVariantOptionId() != null) {
                existing.setVariantOptionId(pvo.getVariantOptionId());
            }
            return repository.save(existing);
        });
    }

    @Override
    public boolean delete(String id) {
        if (!repository.existsById(id)) return false;
        repository.deleteById(id);
        return true;
    }

    @Override
    public List<ProductVariantOption> getByProductVariantId(String productVariantId) {
        return repository.findByProductVariantId(productVariantId);
    }

    @Override
    public List<ProductVariantOption> assignOptionsToVariant(String productVariantId, List<String> variantOptionIds) {
        // Delete all existing mappings for this product variant
        repository.deleteByProductVariantId(productVariantId);

        if (variantOptionIds == null || variantOptionIds.isEmpty()) {
            return List.of();
        }

        Instant now = Instant.now();
        List<ProductVariantOption> newOptions = variantOptionIds.stream()
                .distinct()
                .map(optionId -> ProductVariantOption.builder()
                        .productVariantId(productVariantId)
                        .variantOptionId(optionId)
                        .createdAt(now)
                        .updatedAt(now)
                        .build())
                .collect(Collectors.toList());

        return repository.saveAll(newOptions);
    }
}
