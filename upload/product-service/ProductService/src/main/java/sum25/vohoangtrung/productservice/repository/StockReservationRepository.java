package sum25.vohoangtrung.productservice.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import sum25.vohoangtrung.productservice.document.StockReservation;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface StockReservationRepository extends MongoRepository<StockReservation, String> {
    Optional<StockReservation> findByTransactionId(String transactionId);
    List<StockReservation> findByStatusAndExpiresAtBefore(String status, Instant now);
}
