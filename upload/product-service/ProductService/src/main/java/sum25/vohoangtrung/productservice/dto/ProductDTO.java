package sum25.vohoangtrung.productservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

import sum25.vohoangtrung.productservice.document.Image;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDTO {
    
    private String id;
    
    private String categoryId;
    
    private String brandId;
    
    private String parentId;
    
    @NotBlank(message = "Product name is required")
    @Size(max = 50, message = "Product name must not exceed 50 characters")
    private String name;
    
    private String slug;
    
    private String description;
    
    private Image thumbnail;

    private List<Image> images;

    private Boolean isActive;

    private List<String> installmentPlanIds;

    public List<Image> getImages() {
        return this.images;
    }

    public Image getThumbnail() {
        return this.thumbnail;
    }
}
