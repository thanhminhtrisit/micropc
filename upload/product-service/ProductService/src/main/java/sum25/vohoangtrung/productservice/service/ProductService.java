package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.dto.ProductDTO;
import sum25.vohoangtrung.productservice.dto.InventoryIntakeDTO;
import sum25.vohoangtrung.productservice.dto.OrderFulfillmentDTO;
import sum25.vohoangtrung.productservice.dto.OrderReturnDTO;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ProductService {
    List<ProductDTO> getAllProducts();
    Page<ProductDTO> getAllAdmin(String search, Boolean isActive, String categoryId, String brandId, Pageable pageable);
    ProductDTO getProductById(String id);
    ProductDTO getProductBySlug(String slug);
    List<ProductDTO> getProductsByCategoryId(String categoryId);
    List<ProductDTO> getProductsByBrandId(String brandId);
    List<ProductDTO> getActiveProducts();
    List<ProductDTO> getProductsByParentId(String parentId);
    ProductDTO createProduct(ProductDTO productDTO);
    ProductDTO updateProduct(String id, ProductDTO productDTO);
    void deleteProduct(String id);
    
    // Inventory flow
    void importInventory(InventoryIntakeDTO intakeDTO);

    // Order Fulfillment flow (for Order Service)
    void fulfillOrder(OrderFulfillmentDTO fulfillmentDTO);
    void returnOrder(OrderReturnDTO returnDTO);
}
