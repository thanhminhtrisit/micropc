package sum25.vohoangtrung.productservice.scheduler;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import sum25.vohoangtrung.productservice.document.StockReservation;
import sum25.vohoangtrung.productservice.repository.StockReservationRepository;
import sum25.vohoangtrung.productservice.service.StockReservationService;

import java.time.Instant;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
@EnableScheduling
public class ReservationExpiryScheduler {

    private final StockReservationRepository reservationRepository;
    private final StockReservationService reservationService;

    @Scheduled(fixedRate = 120000) // 2 phút
    public void cancelExpiredReservations() {
        List<StockReservation> expired = reservationRepository
                .findByStatusAndExpiresAtBefore("RESERVED", Instant.now());
        if (!expired.isEmpty()) {
            log.info("Found {} expired reservations", expired.size());
            for (StockReservation r : expired) {
                try {
                    reservationService.cancelReservation(r.getTransactionId());
                } catch (Exception e) {
                    log.error("Failed to cancel expired reservation: {}", r.getTransactionId(), e);
                }
            }
        }
    }
}
