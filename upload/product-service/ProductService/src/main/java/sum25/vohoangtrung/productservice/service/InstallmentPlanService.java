package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.dto.InstallmentPlanDTO;

import java.util.List;

public interface InstallmentPlanService {
    InstallmentPlanDTO.Response createPlan(InstallmentPlanDTO.Request request);
    InstallmentPlanDTO.Response updatePlan(String id, InstallmentPlanDTO.Request request);
    InstallmentPlanDTO.Response getPlan(String id);
    List<InstallmentPlanDTO.Response> getAllPlans();
    List<InstallmentPlanDTO.Response> getActivePlans();
    void deletePlan(String id);
}
