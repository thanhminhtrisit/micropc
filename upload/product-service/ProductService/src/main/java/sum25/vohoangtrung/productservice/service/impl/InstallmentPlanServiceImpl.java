package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.InstallmentPlan;
import sum25.vohoangtrung.productservice.dto.InstallmentPlanDTO;
import sum25.vohoangtrung.productservice.exception.ResourceNotFoundException;
import sum25.vohoangtrung.productservice.repository.InstallmentPlanRepository;
import sum25.vohoangtrung.productservice.service.InstallmentPlanService;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InstallmentPlanServiceImpl implements InstallmentPlanService {

    private final InstallmentPlanRepository installmentPlanRepository;

    @Override
    public InstallmentPlanDTO.Response createPlan(InstallmentPlanDTO.Request request) {
        InstallmentPlan plan = InstallmentPlan.builder()
                .name(request.getName())
                .provider(request.getProvider())
                .term(request.getTerm())
                .interestRate(request.getInterestRate() != null ? request.getInterestRate() : 0.0)
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .build();
        InstallmentPlan saved = installmentPlanRepository.save(plan);
        return mapToResponse(saved);
    }

    @Override
    public InstallmentPlanDTO.Response updatePlan(String id, InstallmentPlanDTO.Request request) {
        InstallmentPlan plan = installmentPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Installment Plan not found with id " + id));

        plan.setName(request.getName());
        plan.setProvider(request.getProvider());
        plan.setTerm(request.getTerm());
        plan.setInterestRate(request.getInterestRate() != null ? request.getInterestRate() : 0.0);
        plan.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);

        InstallmentPlan updated = installmentPlanRepository.save(plan);
        return mapToResponse(updated);
    }

    @Override
    public InstallmentPlanDTO.Response getPlan(String id) {
        InstallmentPlan plan = installmentPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Installment Plan not found with id " + id));
        return mapToResponse(plan);
    }

    @Override
    public List<InstallmentPlanDTO.Response> getAllPlans() {
        return installmentPlanRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<InstallmentPlanDTO.Response> getActivePlans() {
        return installmentPlanRepository.findByIsActive(true).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void deletePlan(String id) {
        if (!installmentPlanRepository.existsById(id)) {
            throw new ResourceNotFoundException("Installment Plan not found with id " + id);
        }
        installmentPlanRepository.deleteById(id);
    }

    private InstallmentPlanDTO.Response mapToResponse(InstallmentPlan plan) {
        return InstallmentPlanDTO.Response.builder()
                .id(plan.getId())
                .name(plan.getName())
                .provider(plan.getProvider())
                .term(plan.getTerm())
                .interestRate(plan.getInterestRate())
                .isActive(plan.getIsActive())
                .createdAt(plan.getCreatedAt())
                .updatedAt(plan.getUpdatedAt())
                .build();
    }
}
