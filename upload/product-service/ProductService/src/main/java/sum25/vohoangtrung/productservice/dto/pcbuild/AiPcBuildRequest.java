package sum25.vohoangtrung.productservice.dto.pcbuild;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiPcBuildRequest {
    
    @NotBlank(message = "Type of PC is required (e.g., Gaming, Office)")
    private String type;
    
    @NotNull(message = "Budget is required")
    @Min(value = 1000000, message = "Budget must be at least 1,000,000 VND")
    private BigDecimal budget;
    
    private String note;
}
