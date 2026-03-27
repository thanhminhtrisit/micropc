package sum25.vohoangtrung.productservice.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import sum25.vohoangtrung.productservice.document.PcBuildItem;

import java.util.List;

public interface PcBuildItemRepository extends MongoRepository<PcBuildItem, String> {
    List<PcBuildItem> findByPcBuildId(String pcBuildId);
}
