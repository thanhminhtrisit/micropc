package sum25.vohoangtrung.productservice.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import sum25.vohoangtrung.productservice.document.InstallmentPlan;

import java.util.List;

@Repository
public interface InstallmentPlanRepository extends MongoRepository<InstallmentPlan, String> {
    List<InstallmentPlan> findByIsActive(Boolean isActive);
}
