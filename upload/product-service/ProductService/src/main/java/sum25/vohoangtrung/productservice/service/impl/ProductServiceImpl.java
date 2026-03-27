package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.Product;
import sum25.vohoangtrung.productservice.dto.ProductDTO;
import sum25.vohoangtrung.productservice.exception.ResourceNotFoundException;
import sum25.vohoangtrung.productservice.repository.BrandRepository;
import sum25.vohoangtrung.productservice.repository.CategoryRepository;
import sum25.vohoangtrung.productservice.repository.ProductRepository;
import sum25.vohoangtrung.productservice.repository.ProductVariantRepository;
import sum25.vohoangtrung.productservice.repository.ProductItemRepository;
import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.document.ProductItem;
import sum25.vohoangtrung.productservice.dto.InventoryIntakeDTO;
import sum25.vohoangtrung.productservice.dto.OrderFulfillmentDTO;
import sum25.vohoangtrung.productservice.dto.OrderReturnDTO;
import sum25.vohoangtrung.productservice.service.ProductService;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductItemRepository itemRepository;
    private final MongoTemplate mongoTemplate;

    @Override
    public List<ProductDTO> getAllProducts() {
        return productRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<ProductDTO> getAllAdmin(String search, Boolean isActive, String categoryId, String brandId, Pageable pageable) {
        Query query = new Query();

        if (search != null && !search.trim().isEmpty()) {
            Criteria searchCriteria = new Criteria().orOperator(
                    Criteria.where("name").regex(".*" + search.trim() + ".*", "i"),
                    Criteria.where("slug").regex(".*" + search.trim() + ".*", "i")
            );
            query.addCriteria(searchCriteria);
        }
        // if (isActive != null) {
        //     query.addCriteria(Criteria.where("isActive").is(isActive));
        // }
        if (categoryId != null && !categoryId.trim().isEmpty()) {
            query.addCriteria(Criteria.where("categoryId").is(categoryId.trim()));
        }
        if (brandId != null && !brandId.trim().isEmpty()) {
            query.addCriteria(Criteria.where("brandId").is(brandId.trim()));
        }

        long total = mongoTemplate.count(query, Product.class);
        query.with(pageable);
        List<Product> products = mongoTemplate.find(query, Product.class);

        List<ProductDTO> dtos = products.stream().map(this::toDTO).collect(Collectors.toList());
        return new PageImpl<>(dtos, pageable, total);
    }

    @Override
    public ProductDTO getProductById(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));
        return toDTO(product);
    }

    @Override
    public ProductDTO getProductBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "slug", slug));
        return toDTO(product);
    }

    @Override
    public List<ProductDTO> getProductsByCategoryId(String categoryId) {
        return productRepository.findByCategoryId(categoryId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductDTO> getProductsByBrandId(String brandId) {
        return productRepository.findByBrandId(brandId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductDTO> getActiveProducts() {
        return productRepository.findByIsActive(    true).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductDTO> getProductsByParentId(String parentId) {
        return productRepository.findByParentId(parentId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ProductDTO createProduct(ProductDTO productDTO) {
        if (productDTO.getCategoryId() != null && !productDTO.getCategoryId().isEmpty()) {
            if (!categoryRepository.existsById(productDTO.getCategoryId())) {
                throw new ResourceNotFoundException("Category", "id", productDTO.getCategoryId());
            }
        }

        if (productDTO.getBrandId() != null && !productDTO.getBrandId().isEmpty()) {
            if (!brandRepository.existsById(productDTO.getBrandId())) {
                throw new ResourceNotFoundException("Brand", "id", productDTO.getBrandId());
            }
        }

        if (productDTO.getParentId() != null && !productDTO.getParentId().isEmpty()) {
            if (!productRepository.existsById(productDTO.getParentId())) {
                throw new ResourceNotFoundException("Parent Product", "id", productDTO.getParentId());
            }
        }

        Product product = Product.builder()
                .categoryId(productDTO.getCategoryId())
                .brandId(productDTO.getBrandId())
                .parentId(productDTO.getParentId())
                .name(productDTO.getName())
                .slug(generateSlug(productDTO.getName()))
                .description(productDTO.getDescription())
                .thumbnail(productDTO.getThumbnail())
                .images(productDTO.getImages())
                .installmentPlanIds(productDTO.getInstallmentPlanIds())
                .isActive(productDTO.getIsActive() != null ? productDTO.getIsActive() : true)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        Product savedProduct = productRepository.save(product);
        return toDTO(savedProduct);
    }

    @Override
    public ProductDTO updateProduct(String id, ProductDTO productDTO) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));

        if (productDTO.getCategoryId() != null && !productDTO.getCategoryId().isEmpty()) {
            if (!categoryRepository.existsById(productDTO.getCategoryId())) {
                throw new ResourceNotFoundException("Category", "id", productDTO.getCategoryId());
            }
        }

        if (productDTO.getBrandId() != null && !productDTO.getBrandId().isEmpty()) {
            if (!brandRepository.existsById(productDTO.getBrandId())) {
                throw new ResourceNotFoundException("Brand", "id", productDTO.getBrandId());
            }
        }

        if (productDTO.getParentId() != null && !productDTO.getParentId().isEmpty()) {
            if (!productRepository.existsById(productDTO.getParentId())) {
                throw new ResourceNotFoundException("Parent Product", "id", productDTO.getParentId());
            }
            if (productDTO.getParentId().equals(id)) {
                throw new IllegalArgumentException("Product cannot be its own parent");
            }
        }

        product.setCategoryId(productDTO.getCategoryId());
        product.setBrandId(productDTO.getBrandId());
        product.setParentId(productDTO.getParentId());
        product.setName(productDTO.getName());
        if (productDTO.getSlug() != null && !productDTO.getSlug().isEmpty()) {
            product.setSlug(productDTO.getSlug());
        } else {
            product.setSlug(generateSlug(productDTO.getName()));
        }
        product.setDescription(productDTO.getDescription());
        product.setThumbnail(productDTO.getThumbnail());
        product.setImages(productDTO.getImages());
        if (productDTO.getIsActive() != null) {
            product.setIsActive(productDTO.getIsActive());
        }
        product.setInstallmentPlanIds(productDTO.getInstallmentPlanIds());
        product.setUpdatedAt(Instant.now());

        Product updatedProduct = productRepository.save(product);
        return toDTO(updatedProduct);
    }

    @Override
    public void deleteProduct(String id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product", "id", id);
        }
        productRepository.deleteById(id);
    }

    @Override
    public void importInventory(InventoryIntakeDTO dto) {
        // 1. Create Product
        Product product = Product.builder()
                .name(dto.getProductName())
                .slug(dto.getProductSlug() != null && !dto.getProductSlug().isEmpty() ? dto.getProductSlug() : generateSlug(dto.getProductName()))
                .brandId(dto.getBrandId())
                .categoryId(dto.getCategoryId())
                .description(dto.getDescription())
                // .thumbnailUrl(dto.getThumbnailUrl()) // Handled via separate update if needed for intake
                .isActive(dto.getIsActive() != null ? dto.getIsActive() : true)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
        Product savedProduct = productRepository.save(product);

        // 2. Create ProductVariant
        ProductVariant variant = ProductVariant.builder()
                .productId(savedProduct.getId())
                .sku(dto.getSku())
                .barcode(dto.getBarcode())
                .price(dto.getPrice())
                .stockQty(dto.getStockQty())
                .isActive(true)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
        ProductVariant savedVariant = variantRepository.save(variant);

        // 3. Create ProductItems (one for each SN)
        if (dto.getSerialNumbers() != null) {
            for (String sn : dto.getSerialNumbers()) {
                if (sn == null || sn.trim().isEmpty()) continue;
                ProductItem item = ProductItem.builder()
                        .productVariantId(savedVariant.getId())
                        .serialNumber(sn.trim())
                        .status("IN_STOCK")
                        .createdAt(Instant.now())
                        .updatedAt(Instant.now())
                        .build();
                itemRepository.save(item);
            }
        }
    }

    @Override
    public void fulfillOrder(OrderFulfillmentDTO dto) {
        if (dto.getSerialNumbers() == null || dto.getSerialNumbers().isEmpty()) {
            return;
        }

        for (String sn : dto.getSerialNumbers()) {
            ProductItem item = itemRepository.findBySerialNumber(sn)
                    .orElseThrow(() -> new ResourceNotFoundException("ProductItem", "serialNumber", sn));

            if (!"IN_STOCK".equals(item.getStatus())) {
                throw new IllegalStateException("Item with SN " + sn + " is not IN_STOCK. Current status: " + item.getStatus());
            }

            // Update item status
            item.setStatus("SOLD");
            item.setOrderId(dto.getOrderId());
            item.setUpdatedAt(Instant.now());
            itemRepository.save(item);

            // Decrement stock in variant
            ProductVariant variant = variantRepository.findById(item.getProductVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", "id", item.getProductVariantId()));

            if (variant.getStockQty() != null && variant.getStockQty() > 0) {
                variant.setStockQty(variant.getStockQty() - 1);
                variant.setUpdatedAt(Instant.now());
                variantRepository.save(variant);
            }
        }
    }

    @Override
    public void returnOrder(OrderReturnDTO dto) {
        if (dto.getSerialNumbers() == null || dto.getSerialNumbers().isEmpty()) {
            return;
        }

        for (String sn : dto.getSerialNumbers()) {
            // 1. Reset Product Item to IN_STOCK and remove Order ID
            ProductItem item = itemRepository.findBySerialNumber(sn)
                    .orElseThrow(() -> new ResourceNotFoundException("ProductItem", "serialNumber", sn));

            if (!"SOLD".equals(item.getStatus())) {
                continue;
            }

            item.setStatus("IN_STOCK");
            item.setOrderId(null);
            item.setUpdatedAt(Instant.now());
            itemRepository.save(item);

            // 2. Increment stock in variant
            ProductVariant variant = variantRepository.findById(item.getProductVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", "id", item.getProductVariantId()));

            if (variant.getStockQty() != null) {
                variant.setStockQty(variant.getStockQty() + 1);
                variant.setUpdatedAt(Instant.now());
                variantRepository.save(variant);
            }

        }
    }

    private ProductDTO toDTO(Product product) {
        return ProductDTO.builder()
                .id(product.getId())
                .categoryId(product.getCategoryId())
                .brandId(product.getBrandId())
                .parentId(product.getParentId())
                .name(product.getName())
                .slug(product.getSlug())
                .description(product.getDescription())
                .thumbnail(product.getThumbnail())
                .images(product.getImages())
                .isActive(product.getIsActive())
                .installmentPlanIds(product.getInstallmentPlanIds())
                .build();
    }

    private String generateSlug(String name) {
        return name.toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .trim();
    }
}
