package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.dto.CategoryDTO;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CategoryService {
    List<CategoryDTO> getAllCategories();
    Page<CategoryDTO> getAllAdmin(String search, Boolean isActive, String parentId, Pageable pageable);
    CategoryDTO getCategoryById(String id);
    CategoryDTO getCategoryBySlug(String slug);
    List<CategoryDTO> getCategoriesByParentId(String parentId);
    List<CategoryDTO> getRootCategories();
    CategoryDTO createCategory(CategoryDTO categoryDTO);
    CategoryDTO updateCategory(String id, CategoryDTO categoryDTO);
    void deleteCategory(String id);
}
