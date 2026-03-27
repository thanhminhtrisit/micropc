package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.dto.StockReserveRequest;
import sum25.vohoangtrung.productservice.dto.StockReserveResponse;

public interface StockReservationService {
    /** PHASE 1 — PREPARE: trừ stockQty, tăng reservedQty. Nếu bất kỳ item nào không đủ stock → rollback tất cả. */
    StockReserveResponse reserveStock(StockReserveRequest request);

    /** PHASE 2 — COMMIT: payment thành công, clear reservedQty. */
    void confirmReservation(String transactionId);

    /** PHASE 2 — ROLLBACK: payment thất bại, hoàn stockQty + clear reservedQty. */
    void cancelReservation(String transactionId);
}
