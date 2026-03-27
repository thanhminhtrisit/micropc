package sum25.vohoangtrung.productservice.dto.pcbuild;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PcBuildCartRequest {

    @NotNull(message = "PC Type ID is required")
    private String pcTypeId;

    private String name;

    private String description;

    @NotEmpty(message = "Selected variants cannot be empty")
    private List<SelectedVariant> selectedVariants;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SelectedVariant {
        @NotNull(message = "Slot ID is required")
        private String pcTypeSlotId;

        @NotNull(message = "Variant ID is required")
        private String productVariantId;

        @NotNull(message = "Quantity is required")
        private Integer quantity;
    }
}
