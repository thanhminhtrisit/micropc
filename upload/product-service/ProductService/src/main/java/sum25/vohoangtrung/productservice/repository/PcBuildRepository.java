package sum25.vohoangtrung.productservice.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import sum25.vohoangtrung.productservice.document.PcBuild;

import sum25.vohoangtrung.productservice.document.PcBuildStatus;
import java.util.List;

public interface PcBuildRepository extends MongoRepository<PcBuild, String> {
    List<PcBuild> findByStatus(PcBuildStatus status);
}
