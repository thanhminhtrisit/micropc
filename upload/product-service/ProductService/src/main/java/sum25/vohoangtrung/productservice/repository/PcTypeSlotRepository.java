package sum25.vohoangtrung.productservice.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import sum25.vohoangtrung.productservice.document.PcTypeSlot;

import java.util.List;

public interface PcTypeSlotRepository extends MongoRepository<PcTypeSlot, String> {
    List<PcTypeSlot> findByPcTypeIdOrderBySortOrderAsc(String pcTypeId);
}
