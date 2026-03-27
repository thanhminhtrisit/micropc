package sum25.vohoangtrung.productservice.dto.pcbuild;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotNull;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiPcBuildSaveRequest {
    
    @NotNull(message = "PC Type ID is required")
    private String pcTypeId;
    
    private String name;
    
    private String description;
    
    @NotNull(message = "AI Response data is required")
    private AiPcBuildResponse aiResponse;
}
