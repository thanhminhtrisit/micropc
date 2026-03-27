package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.Product;
import sum25.vohoangtrung.productservice.document.ProductItem;
import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.dto.ProductItemResponseDTO;
import sum25.vohoangtrung.productservice.repository.ProductItemRepository;
import sum25.vohoangtrung.productservice.repository.ProductRepository;
import sum25.vohoangtrung.productservice.repository.ProductVariantRepository;
import sum25.vohoangtrung.productservice.service.ProductItemService;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductItemServiceImpl implements ProductItemService {

    private final ProductItemRepository repository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductRepository productRepository;
    private final MongoTemplate mongoTemplate;

    @Override
    public Page<ProductItemResponseDTO> getAll(String search, String status, Pageable pageable) {
        Query query = new Query();

        if (search != null && !search.trim().isEmpty()) {
            Criteria searchCriteria = new Criteria().orOperator(
                    Criteria.where("serialNumber").regex(".*" + search.trim() + ".*", "i"),
                    Criteria.where("orderId").regex(".*" + search.trim() + ".*", "i")
            );
            query.addCriteria(searchCriteria);
        }

        if (status != null && !status.trim().isEmpty()) {
            query.addCriteria(Criteria.where("status").is(status.trim()));
        }

        long total = mongoTemplate.count(query, ProductItem.class);
        query.with(pageable);
        List<ProductItem> items = mongoTemplate.find(query, ProductItem.class);

        // Populate names
        Set<String> variantIds = items.stream()
                .map(ProductItem::getProductVariantId)
                .collect(Collectors.toSet());

        List<ProductVariant> variants = productVariantRepository.findAllById(variantIds);
        Map<String, ProductVariant> variantMap = variants.stream()
                .collect(Collectors.toMap(ProductVariant::getId, v -> v));

        Set<String> productIds = variants.stream()
                .map(ProductVariant::getProductId)
                .collect(Collectors.toSet());

        List<Product> products = productRepository.findAllById(productIds);
        Map<String, String> productNameMap = products.stream()
                .collect(Collectors.toMap(Product::getId, Product::getName));

        List<ProductItemResponseDTO> dtos = items.stream()
                .map(item -> {
                    String variantId = item.getProductVariantId();
                    String variantName = "Unknown Variant";
                    
                    if (variantMap.containsKey(variantId)) {
                        ProductVariant v = variantMap.get(variantId);
                        String pName = productNameMap.getOrDefault(v.getProductId(), "Unknown Product");
                        variantName = pName + " (" + v.getSku() + ")";
                    }

                    return ProductItemResponseDTO.builder()
                            .id(item.getId())
                            .productVariantId(item.getProductVariantId())
                            .productVariantName(variantName)
                            .serialNumber(item.getSerialNumber())
                            .status(item.getStatus())
                            .orderId(item.getOrderId())
                            .purchaseOrderId(item.getPurchaseOrderId())
                            .createdAt(item.getCreatedAt())
                            .updatedAt(item.getUpdatedAt())
                            .build();
                })
                .collect(Collectors.toList());

        return new PageImpl<>(dtos, pageable, total);
    }

    @Override
    public String getProductVariantBySN(String serialNumber) {
        ProductItem item = repository.findBySerialNumber(serialNumber).orElse(null);
        if (item == null) {
            return null;
        }
        ProductVariant variant = productVariantRepository.findById(item.getProductVariantId()).orElse(null);
        if (variant == null) {
            return null;
        }
        return variant.getId();
    }
}
