package sum25.vohoangtrung.productservice.document;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "product_items")
public class ProductItem extends AbstractEntity {
    private String productVariantId; // Nó thuộc mẫu máy nào? (VD: Dell G15)
    
    @Indexed(unique = true)
    private String serialNumber;     // Số Serial DUY NHẤT (Ví dụ: ABC123XYZ)
    
    private String status;           // IN_STOCK (Trong kho), SOLD (Đã bán), WARRANTY (Đang sửa)
    
    private String orderId;          // Để biết máy này bán theo đơn hàng nào
    private String purchaseOrderId;  // Để biết máy này nhập từ lô hàng nào
}
