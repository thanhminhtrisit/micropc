package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.VariantOption;
import sum25.vohoangtrung.productservice.repository.VariantOptionRepository;
import sum25.vohoangtrung.productservice.service.ProductVariantOptionService;
import sum25.vohoangtrung.productservice.service.VariantOptionService;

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
public class VariantOptionServiceImpl implements VariantOptionService {

    private final VariantOptionRepository repository;
    private final ProductVariantOptionService productVariantOptionService;
    private final MongoTemplate mongoTemplate;

    @Override
    public VariantOption create(VariantOption variantOption) {
        if (variantOption.getCreatedAt() == null) {
            variantOption.setCreatedAt(Instant.now());
        }
        variantOption.setUpdatedAt(Instant.now());
        return repository.save(variantOption);
    }

    @Override
    public Optional<VariantOption> getById(String id) {
        return repository.findById(id);
    }

    @Override
    public List<VariantOption> getAll() {
        return repository.findAll();
    }

    @Override
    public Page<VariantOption> getAllAdmin(String search, String variantId, Pageable pageable) {
        Query query = new Query();

        if (search != null && !search.trim().isEmpty()) {
            query.addCriteria(Criteria.where("value").regex(".*" + search.trim() + ".*", "i"));
        }
        if (variantId != null && !variantId.trim().isEmpty()) {
            query.addCriteria(Criteria.where("variantId").is(variantId.trim()));
        }

        long total = mongoTemplate.count(query, VariantOption.class);
        query.with(pageable);
        List<VariantOption> options = mongoTemplate.find(query, VariantOption.class);

        return new PageImpl<>(options, pageable, total);
    }

    @Override
    public Optional<VariantOption> update(String id, VariantOption variantOption) {
        return repository.findById(id).map(existing -> {
            if (variantOption.getVariantId() != null && !variantOption.getVariantId().isEmpty()) {
                existing.setVariantId(variantOption.getVariantId());
            }
            if (variantOption.getValue() != null) {
                existing.setValue(variantOption.getValue());
            }
            if (variantOption.getSortOrder() != null) {
                existing.setSortOrder(variantOption.getSortOrder());
            }
            existing.setUpdatedAt(Instant.now());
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
    public List<sum25.vohoangtrung.productservice.dto.VariantOptionDTO> getByVariantId(String variantId, String productVariantId) {
        if (variantId == null || variantId.isEmpty()) return List.of();
        
        List<VariantOption> options = repository.findByVariantId(variantId);
        
        List<String> chosenOptionIds = List.of();
        if (productVariantId != null && !productVariantId.isEmpty()) {
            chosenOptionIds = productVariantOptionService.getByProductVariantId(productVariantId)
                    .stream()
                    .map(sum25.vohoangtrung.productservice.document.ProductVariantOption::getVariantOptionId)
                    .collect(java.util.stream.Collectors.toList());
        }

        final List<String> finalChosen = chosenOptionIds;

        return options.stream()
            .map(opt -> sum25.vohoangtrung.productservice.dto.VariantOptionDTO.fromEntity(opt, finalChosen.contains(opt.getId())))
            .collect(java.util.stream.Collectors.toList());
    }
}
