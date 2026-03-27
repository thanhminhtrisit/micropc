package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.document.StockReservation;
import sum25.vohoangtrung.productservice.dto.StockReserveRequest;
import sum25.vohoangtrung.productservice.dto.StockReserveResponse;
import sum25.vohoangtrung.productservice.repository.ProductVariantRepository;
import sum25.vohoangtrung.productservice.repository.StockReservationRepository;
import sum25.vohoangtrung.productservice.service.StockReservationService;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class StockReservationServiceImpl implements StockReservationService {

    private final ProductVariantRepository variantRepository;
    private final StockReservationRepository reservationRepository;
    private static final int EXPIRY_MINUTES = 15;

    @Override
    public StockReserveResponse reserveStock(StockReserveRequest request) {
        log.info("2PC PREPARE — Reserve stock, txnId: {}", request.getTransactionId());

        List<StockReservation.ReservedItem> reservedItems = new ArrayList<>();
        List<ProductVariant> updatedVariants = new ArrayList<>();

        for (StockReserveRequest.ReserveItem item : request.getItems()) {
            ProductVariant variant = variantRepository.findById(item.getVariantId()).orElse(null);

            if (variant == null) {
                rollbackPartial(updatedVariants, reservedItems);
                return StockReserveResponse.builder().success(false)
                        .transactionId(request.getTransactionId())
                        .failReason("VARIANT_NOT_FOUND:" + item.getVariantId()).build();
            }

            int available = variant.getStockQty() != null ? variant.getStockQty() : 0;
            if (available < item.getQuantity()) {
                rollbackPartial(updatedVariants, reservedItems);
                return StockReserveResponse.builder().success(false)
                        .transactionId(request.getTransactionId())
                        .failReason("INSUFFICIENT_STOCK:" + item.getVariantId()
                                + ":available=" + available + ":requested=" + item.getQuantity()).build();
            }

            variant.setStockQty(available - item.getQuantity());
            int reserved = variant.getReservedQty() != null ? variant.getReservedQty() : 0;
            variant.setReservedQty(reserved + item.getQuantity());
            variant.setUpdatedAt(Instant.now());
            variantRepository.save(variant);

            updatedVariants.add(variant);
            reservedItems.add(StockReservation.ReservedItem.builder()
                    .variantId(item.getVariantId()).quantity(item.getQuantity()).build());
        }

        reservationRepository.save(StockReservation.builder()
                .transactionId(request.getTransactionId())
                .items(reservedItems)
                .status("RESERVED")
                .expiresAt(Instant.now().plus(EXPIRY_MINUTES, ChronoUnit.MINUTES))
                .createdAt(Instant.now()).updatedAt(Instant.now()).build());

        log.info("2PC PREPARE OK — Reserved {} items, txnId: {}", reservedItems.size(), request.getTransactionId());
        return StockReserveResponse.builder().success(true).transactionId(request.getTransactionId()).build();
    }

    @Override
    public void confirmReservation(String transactionId) {
        log.info("2PC COMMIT — txnId: {}", transactionId);
        StockReservation reservation = reservationRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Reservation not found: " + transactionId));

        if (!"RESERVED".equals(reservation.getStatus())) {
            log.warn("Reservation {} already {}", transactionId, reservation.getStatus());
            return;
        }

        for (StockReservation.ReservedItem item : reservation.getItems()) {
            variantRepository.findById(item.getVariantId()).ifPresent(variant -> {
                int r = variant.getReservedQty() != null ? variant.getReservedQty() : 0;
                variant.setReservedQty(Math.max(0, r - item.getQuantity()));
                variant.setUpdatedAt(Instant.now());
                variantRepository.save(variant);
            });
        }

        reservation.setStatus("CONFIRMED");
        reservation.setUpdatedAt(Instant.now());
        reservationRepository.save(reservation);
        log.info("2PC COMMIT OK — txnId: {}", transactionId);
    }

    @Override
    public void cancelReservation(String transactionId) {
        log.info("2PC ROLLBACK — txnId: {}", transactionId);
        StockReservation reservation = reservationRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Reservation not found: " + transactionId));

        if (!"RESERVED".equals(reservation.getStatus())) {
            log.warn("Reservation {} already {}", transactionId, reservation.getStatus());
            return;
        }

        for (StockReservation.ReservedItem item : reservation.getItems()) {
            variantRepository.findById(item.getVariantId()).ifPresent(variant -> {
                int stock = variant.getStockQty() != null ? variant.getStockQty() : 0;
                variant.setStockQty(stock + item.getQuantity());
                int r = variant.getReservedQty() != null ? variant.getReservedQty() : 0;
                variant.setReservedQty(Math.max(0, r - item.getQuantity()));
                variant.setUpdatedAt(Instant.now());
                variantRepository.save(variant);
            });
        }

        reservation.setStatus("CANCELLED");
        reservation.setUpdatedAt(Instant.now());
        reservationRepository.save(reservation);
        log.info("2PC ROLLBACK OK — txnId: {}", transactionId);
    }

    private void rollbackPartial(List<ProductVariant> variants, List<StockReservation.ReservedItem> items) {
        for (int i = 0; i < items.size(); i++) {
            ProductVariant v = variants.get(i);
            StockReservation.ReservedItem item = items.get(i);
            int stock = v.getStockQty() != null ? v.getStockQty() : 0;
            v.setStockQty(stock + item.getQuantity());
            int r = v.getReservedQty() != null ? v.getReservedQty() : 0;
            v.setReservedQty(Math.max(0, r - item.getQuantity()));
            v.setUpdatedAt(Instant.now());
            variantRepository.save(v);
        }
    }
}
