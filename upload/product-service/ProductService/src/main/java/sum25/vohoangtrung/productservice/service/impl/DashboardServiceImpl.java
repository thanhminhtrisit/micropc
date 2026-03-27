package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.dto.ProductDashboardStatsResponse;
import sum25.vohoangtrung.productservice.repository.ProductRepository;
import sum25.vohoangtrung.productservice.repository.ProductVariantRepository;
import sum25.vohoangtrung.productservice.service.DashboardService;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;

    @Override
    public ProductDashboardStatsResponse getProductDashboardStats() {
        long totalProducts = productRepository.count();
        long inStock = productVariantRepository.countByStockQtyGreaterThan(10);
        long lowStock = productVariantRepository.countByStockQtyBetween(1, 10);
        long outOfStock = productVariantRepository.countByStockQtyLessThanEqual(0) + productVariantRepository.countByStockQtyIsNull();

        return ProductDashboardStatsResponse.builder()
                .totalProducts(totalProducts)
                .inStock(inStock)
                .lowStock(lowStock)
                .outOfStock(outOfStock)
                .build();
    }
}
