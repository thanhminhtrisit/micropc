package sum25.vohoangtrung.productservice.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import sum25.vohoangtrung.productservice.document.PcType;

public interface PcTypeRepository extends MongoRepository<PcType, String> {
}
