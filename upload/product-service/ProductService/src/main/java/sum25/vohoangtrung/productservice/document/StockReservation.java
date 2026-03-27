package sum25.vohoangtrung.productservice.document;

import lombok.*;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "stock_reservations")
public class StockReservation extends AbstractEntity {

    @Indexed(unique = true)
    private String transactionId;

    private List<ReservedItem> items;

    private String status; // RESERVED, CONFIRMED, CANCELLED

    private Instant expiresAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReservedItem {
        private String variantId;
        private Integer quantity;
    }
}
