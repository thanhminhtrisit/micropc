package sum25.vohoangtrung.productservice.dto.pcbuild;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PcTypeSlotRequest {

    @NotBlank(message = "Slot code is required")
    private String slotCode;

    @NotBlank(message = "Slot name is required")
    private String slotName;

    @NotNull(message = "minQty is required")
    private Integer minQty;

    @NotNull(message = "maxQty is required")
    private Integer maxQty;

    @NotNull(message = "isRequired flag is required")
    private Boolean isRequired;

    @NotNull(message = "sortOrder is required")
    private Integer sortOrder;

    private List<String> categoryIds;
}
