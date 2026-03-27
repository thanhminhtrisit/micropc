package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.repository.ProductVariantRepository;
import sum25.vohoangtrung.productservice.repository.ProductRepository;
import sum25.vohoangtrung.productservice.repository.ProductVariantOptionRepository;
import sum25.vohoangtrung.productservice.repository.CategoryRepository;
import sum25.vohoangtrung.productservice.service.ProductVariantService;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import sum25.vohoangtrung.productservice.document.ProductItem;
import sum25.vohoangtrung.productservice.repository.ProductItemRepository;
import sum25.vohoangtrung.productservice.exception.ResourceNotFoundException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.Set;
import java.util.Comparator;
import org.springframework.data.domain.Sort;

import sum25.vohoangtrung.productservice.dto.ProductStockStatsDTO;

@Service
@RequiredArgsConstructor
public class ProductVariantServiceImpl implements ProductVariantService {

    private final ProductVariantRepository repository;
    private final ProductRepository productRepository;
    private final ProductVariantOptionRepository productVariantOptionRepository;
    private final ProductItemRepository productItemRepository;
    private final CategoryRepository categoryRepository;
    private final MongoTemplate mongoTemplate;

    @Override
    public ProductStockStatsDTO getStockStats() {
        long total = repository.count();
        
        // Out of stock: qty = 0
        Query outOfStockQuery = new Query(Criteria.where("stockQty").is(0));
        long outOfStock = mongoTemplate.count(outOfStockQuery, ProductVariant.class);
        
        // Low stock: 0 < qty < 10 (or whatever threshold makes sense)
        // User mentioned < 10% on total products, but for individual items, usually we use a threshold like 10.
        Query lowStockQuery = new Query(Criteria.where("stockQty").gt(0).lt(10));
        long lowStock = mongoTemplate.count(lowStockQuery, ProductVariant.class);
        
        long inStock = total - outOfStock;
        
        return ProductStockStatsDTO.builder()
                .total(total)
                .inStock(inStock)
                .lowStock(lowStock)
                .outOfStock(outOfStock)
                .build();
    }

    @Override
    public ProductVariant create(ProductVariant pv) {
        if (pv.getCreatedAt() == null) {
            pv.setCreatedAt(Instant.now());
        }
        pv.setUpdatedAt(Instant.now());
        return repository.save(pv);
    }

    @Override
    public Optional<ProductVariant> getById(String id) {
        return repository.findById(id);
    }

    @Override
    public List<ProductVariant> getAll() {
        return repository.findAll();
    }

    @Override
    public Page<ProductVariant> getAllAdmin(String search, Boolean isActive, String productId, Pageable pageable) {
        Query query = new Query();

        if (search != null && !search.trim().isEmpty()) {
            Criteria searchCriteria = new Criteria().orOperator(
                    Criteria.where("sku").regex(".*" + search.trim() + ".*", "i"),
                    Criteria.where("barcode").regex(".*" + search.trim() + ".*", "i")
            );
            query.addCriteria(searchCriteria);
        }
        if (isActive != null) {
            query.addCriteria(Criteria.where("isActive").is(isActive));
        }
        if (productId != null && !productId.trim().isEmpty()) {
            query.addCriteria(Criteria.where("productId").is(productId.trim()));
        }

        long total = mongoTemplate.count(query, ProductVariant.class);
        query.with(pageable);
        List<ProductVariant> variants = mongoTemplate.find(query, ProductVariant.class);

        return new PageImpl<>(variants, pageable, total);
    }

    @Override
    public List<ProductVariant> getAll(String productId, String brandId, String variantOptionId, Boolean isActive, int page, int size) {
        List<ProductVariant> base;

        // 1) productId filter has highest priority
        if (productId != null && !productId.isEmpty()) {
            base = repository.findByProductId(productId);
        }
        // 2) brandId -> lookup products for brand then variants for those products
        else if (brandId != null && !brandId.isEmpty()) {
            List<String> productIds = productRepository.findByBrandId(brandId).stream()
                    .map(p -> p.getId())
                    .collect(Collectors.toList());

            if (productIds.isEmpty()) return List.of();
            base = repository.findByProductIdIn(productIds);
        }
        // 3) default: all variants
        else {
            base = repository.findAll();
        }

        // 4) variantOptionId filter: find productVariantIds associated with this variantOption
        if (variantOptionId != null && !variantOptionId.isEmpty()) {
            List<String> matchedVariantIds = productVariantOptionRepository.findByVariantOptionId(variantOptionId).stream()
                    .map(pvo -> pvo.getProductVariantId())
                    .collect(Collectors.toList());

            if (matchedVariantIds.isEmpty()) return List.of();

            Set<String> matchedVariantIdSet = matchedVariantIds.stream().collect(Collectors.toSet());
            base = base.stream()
                    .filter(pv -> pv.getId() != null && matchedVariantIdSet.contains(pv.getId()))
                    .collect(Collectors.toList());
        }

        // 5) isActive filter
        if (isActive != null) {
            base = base.stream()
                    .filter(pv -> pv.getIsActive() != null && pv.getIsActive().equals(isActive))
                    .collect(Collectors.toList());
        }

        // 6) simple pagination: slice the list
        if (page < 0) page = 0;
        if (size <= 0) size = 20;
        int fromIndex = page * size;
        if (fromIndex >= base.size()) return List.of();
        int toIndex = Math.min(fromIndex + size, base.size());
        return base.subList(fromIndex, toIndex);
    }

    @Override
    public Page<ProductVariant> getAllByFilter(List<String> productIds, List<String> brandIds, List<String> variantOptionIds, String categorySlug, Boolean isActive, Pageable pageable) {
        // Build effective product ids from productIds, brandIds, OR categorySlug
        List<String> effectiveProductIds = null;

        if (productIds != null && !productIds.isEmpty()) {
            effectiveProductIds = productIds.stream()
                    .filter(id -> id != null && !id.isEmpty())
                    .flatMap(id -> productRepository.findById(id).stream())
                    .filter(p -> p.getIsActive() != null && p.getIsActive())
                    .map(p -> p.getId())
                    .collect(Collectors.toList());
            if (effectiveProductIds.isEmpty()) return Page.empty(pageable);
        } else if (brandIds != null && !brandIds.isEmpty()) {
            effectiveProductIds = brandIds.stream()
                    .flatMap(bid -> productRepository.findByBrandId(bid).stream())
                    .filter(p -> p.getIsActive() != null && p.getIsActive())
                    .map(p -> p.getId())
                    .collect(Collectors.toList());
            if (effectiveProductIds.isEmpty()) return Page.empty(pageable);
        } else if (categorySlug != null && !categorySlug.isEmpty()) {
            // Find category by slug (case-insensitive)
            effectiveProductIds = categoryRepository.findBySlug(categorySlug.toLowerCase()).stream()
                    .flatMap(cat -> productRepository.findByCategoryId(cat.getId()).stream())
                    .filter(p -> p.getIsActive() != null && p.getIsActive())
                    .map(p -> p.getId())
                    .collect(Collectors.toList());
            if (effectiveProductIds.isEmpty()) return Page.empty(pageable);
        } else {
            // NO FILTER: default to all ACTIVE products
            effectiveProductIds = productRepository.findByIsActive(true).stream()
                    .map(p -> p.getId())
                    .collect(Collectors.toList());
        }

        // Build set of matched productVariantIds from variantOptionIds (if present)
        Set<String> matchedVariantIdsSet = null;
        if (variantOptionIds != null && !variantOptionIds.isEmpty()) {
            List<String> matched = variantOptionIds.stream()
                    .flatMap(vid -> productVariantOptionRepository.findByVariantOptionId(vid).stream())
                    .map(pvo -> pvo.getProductVariantId())
                    .collect(Collectors.toList());
            if (matched.isEmpty()) return Page.empty(pageable);
            matchedVariantIdsSet = matched.stream().collect(Collectors.toSet());
        }

        // Cases:
        // - no filters: repository.findAll(pageable)
        // - only effectiveProductIds: repository.findByProductIdIn(effectiveProductIds, pageable)
        // - only matchedVariantIdsSet: repository.findAllById(matchedVariantIds) then filter/page in memory
        // - both: repository.findByProductIdIn(effectiveProductIds) (no pageable) then filter by matchedVariantIdsSet and isActive, then page in memory

        // 1) No productId/brand filter and no variantOption filter -> delegate to repo pageable
        if ((effectiveProductIds == null || effectiveProductIds.isEmpty()) && (matchedVariantIdsSet == null)) {
            if (isActive == null) {
                return repository.findAll(pageable);
            } else {
                // No repository method for isActive+pageable implemented; fallback to findAll then filter/page in memory
                List<ProductVariant> all = repository.findAll();
                List<ProductVariant> filtered = all.stream()
                        .filter(pv -> pv.getIsActive() != null && pv.getIsActive().equals(isActive))
                        .collect(Collectors.toList());
                return toPage(filtered, pageable);
            }
        }

        // 2) Only effectiveProductIds present and no variantOption filter -> repository query with pageable
        if (effectiveProductIds != null && !effectiveProductIds.isEmpty() && matchedVariantIdsSet == null) {
            if (isActive == null) {
                return repository.findByProductIdIn(effectiveProductIds, pageable);
            } else {
                // fetch all variants for those products, filter by isActive and page in memory
                List<ProductVariant> list = repository.findByProductIdIn(effectiveProductIds);
                List<ProductVariant> filtered = list.stream().filter(pv -> pv.getIsActive() != null && pv.getIsActive().equals(isActive)).collect(Collectors.toList());
                return toPage(filtered, pageable);
            }
        }

        // 3) matchedVariantIdsSet present (with or without effectiveProductIds) -> load variants by ids and then apply remaining filters/page in memory
        // matchedVariantIdsSet guaranteed non-null here
        List<ProductVariant> candidates = repository.findAllById(matchedVariantIdsSet);

        if (effectiveProductIds != null && !effectiveProductIds.isEmpty()) {
            final List<String> finalEffectiveProductIds = effectiveProductIds;
            candidates = candidates.stream().filter(pv -> pv.getProductId() != null && finalEffectiveProductIds.contains(pv.getProductId())).collect(Collectors.toList());
        }

        if (isActive != null) {
            candidates = candidates.stream().filter(pv -> pv.getIsActive() != null && pv.getIsActive().equals(isActive)).collect(Collectors.toList());
        }

        return toPage(candidates, pageable);
    }

    private Page<ProductVariant> toPage(List<ProductVariant> list, Pageable pageable) {
        int total = list.size();

        // Apply sorting from pageable (only supports simple field names; implement price comparator explicitly)
        if (pageable.getSort() != null && pageable.getSort().isSorted()) {
            // Build a combined comparator from Sort.Order(s)
            Comparator<ProductVariant> combined = null;
            for (Sort.Order order : pageable.getSort()) {
                Comparator<ProductVariant> comp;
                String property = order.getProperty();
                boolean asc = order.isAscending();

                if ("price".equals(property)) {
                    comp = Comparator.comparing(pv -> pv.getPrice() == null ? BigDecimal.ZERO : pv.getPrice(), BigDecimal::compareTo);
                } else if ("sku".equals(property)) {
                    comp = Comparator.comparing(pv -> pv.getSku() == null ? "" : pv.getSku(), String::compareToIgnoreCase);
                } else {
                    // fallback: no comparator available for this property; skip
                    comp = null;
                }

                if (comp != null) {
                    if (!asc) comp = comp.reversed();
                    combined = combined == null ? comp : combined.thenComparing(comp);
                }
            }

            if (combined != null) {
                list = list.stream().sorted(combined).collect(Collectors.toList());
            }
        }

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), total);
        if (start >= total) {
            return new PageImpl<>(List.of(), pageable, total);
        }
        List<ProductVariant> pageContent = list.subList(start, end);
        return new PageImpl<>(pageContent, pageable, total);
    }

    @Override
    public Optional<ProductVariant> update(String id, ProductVariant pv) {
        return repository.findById(id).map(existing -> {
            if (pv.getProductId() != null) existing.setProductId(pv.getProductId());
            if (pv.getSku() != null) existing.setSku(pv.getSku());
            if (pv.getBarcode() != null) existing.setBarcode(pv.getBarcode());
            if (pv.getPrice() != null) existing.setPrice(pv.getPrice());
            if (pv.getCompareAtPrice() != null) existing.setCompareAtPrice(pv.getCompareAtPrice());
            // Intentionally ignoring pv.getStockQty() to prevent manual stock overrides
            if (pv.getIsActive() != null) existing.setIsActive(pv.getIsActive());
            existing.setUpdatedAt(Instant.now());
            return repository.save(existing);
        });
    }

    @Override
    public void addItemsToVariant(String id, List<String> serialNumbers) {
        if (serialNumbers == null || serialNumbers.isEmpty()) return;

        ProductVariant variant = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", "id", id));

        int addedCount = 0;
        for (String sn : serialNumbers) {
            String cleanSn = sn != null ? sn.trim() : "";
            if (cleanSn.isEmpty()) continue;
            
            // Optional: check if SN already exists globally to avoid duplicates
            // For now, assuming UI/unique index handles or permits it.
            
            ProductItem item = ProductItem.builder()
                    .productVariantId(variant.getId())
                    .serialNumber(cleanSn)
                    .status("IN_STOCK")
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build();
            productItemRepository.save(item);
            addedCount++;
        }

        if (addedCount > 0) {
            int currentStock = variant.getStockQty() != null ? variant.getStockQty() : 0;
            variant.setStockQty(currentStock + addedCount);
            variant.setUpdatedAt(Instant.now());
            repository.save(variant);
        }
    }

    @Override
    public boolean delete(String id) {
        if (!repository.existsById(id)) return false;
        repository.deleteById(id);
        return true;
    }

    @Override
    public List<ProductVariant> getByProductId(String productId) {
        return repository.findByProductId(productId);
    }
}
