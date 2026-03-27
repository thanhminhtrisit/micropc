package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.WarrantyPolicy;
import sum25.vohoangtrung.productservice.repository.WarrantyPolicyRepository;
import sum25.vohoangtrung.productservice.service.WarrantyPolicyService;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class WarrantyPolicyServiceImpl implements WarrantyPolicyService {

    private final WarrantyPolicyRepository repository;
    private final org.springframework.data.mongodb.core.MongoTemplate mongoTemplate;

    @Override
    public WarrantyPolicy create(WarrantyPolicy wp) {
        if (wp.getCreatedAt() == null) {
            wp.setCreatedAt(Instant.now());
        }
        wp.setUpdatedAt(Instant.now());
        return repository.save(wp);
    }

    @Override
    public Optional<WarrantyPolicy> getById(String id) {
        return repository.findById(id);
    }

    @Override
    public List<WarrantyPolicy> getAll() {
        return repository.findAll();
    }

    @Override
    public org.springframework.data.domain.Page<WarrantyPolicy> getAllAdmin(String search, org.springframework.data.domain.Pageable pageable) {
        org.springframework.data.mongodb.core.query.Query query = new org.springframework.data.mongodb.core.query.Query();
        if (search != null && !search.trim().isEmpty()) {
            org.springframework.data.mongodb.core.query.Criteria criteria = new org.springframework.data.mongodb.core.query.Criteria().orOperator(
                    org.springframework.data.mongodb.core.query.Criteria.where("name").regex(search, "i"),
                    org.springframework.data.mongodb.core.query.Criteria.where("provider").regex(search, "i")
            );
            query.addCriteria(criteria);
        }
        
        long total = mongoTemplate.count(query, WarrantyPolicy.class);
        query.with(pageable);
        List<WarrantyPolicy> content = mongoTemplate.find(query, WarrantyPolicy.class);
        return org.springframework.data.support.PageableExecutionUtils.getPage(content, pageable, () -> total);
    }

    @Override
    public Optional<WarrantyPolicy> update(String id, WarrantyPolicy wp) {
        return repository.findById(id).map(existing -> {
            existing.setName(wp.getName());
            existing.setDurationMonths(wp.getDurationMonths());
            existing.setTerms(wp.getTerms());
            existing.setProvider(wp.getProvider());
            existing.setBrandId(wp.getBrandId());
            existing.setUpdatedAt(Instant.now());
            return repository.save(existing);
        });
    }

    @Override
    public List<WarrantyPolicy> findByBrandId(String brandId) {
        return repository.findByBrandId(brandId);
    }

    @Override
    public boolean delete(String id) {
        if (!repository.existsById(id)) return false;
        repository.deleteById(id);
        return true;
    }
}
