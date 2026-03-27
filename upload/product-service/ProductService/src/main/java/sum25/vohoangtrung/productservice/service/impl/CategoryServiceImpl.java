package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.Category;
import sum25.vohoangtrung.productservice.dto.CategoryDTO;
import sum25.vohoangtrung.productservice.exception.ResourceNotFoundException;
import sum25.vohoangtrung.productservice.repository.CategoryRepository;
import sum25.vohoangtrung.productservice.service.CategoryService;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final MongoTemplate mongoTemplate;

    @Override
    public List<CategoryDTO> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<CategoryDTO> getAllAdmin(String search, Boolean isActive, String parentId, Pageable pageable) {
        Query query = new Query();

        if (search != null && !search.trim().isEmpty()) {
            query.addCriteria(Criteria.where("name").regex(".*" + search.trim() + ".*", "i"));
        }
        if (isActive != null) {
            query.addCriteria(Criteria.where("isActive").is(isActive));
        }
        if (parentId != null && !parentId.trim().isEmpty()) {
            query.addCriteria(Criteria.where("parentId").is(parentId.trim()));
        }

        long total = mongoTemplate.count(query, Category.class);
        query.with(pageable);
        List<Category> categories = mongoTemplate.find(query, Category.class);

        List<CategoryDTO> dtos = categories.stream().map(this::toDTO).collect(Collectors.toList());
        return new PageImpl<>(dtos, pageable, total);
    }

    @Override
    public CategoryDTO getCategoryById(String id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));
        return toDTO(category);
    }

    @Override
    public CategoryDTO getCategoryBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "slug", slug));
        return toDTO(category);
    }

    @Override
    public List<CategoryDTO> getCategoriesByParentId(String parentId) {
        return categoryRepository.findByParentId(parentId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<CategoryDTO> getRootCategories() {
        return categoryRepository.findByParentIdIsNull().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CategoryDTO createCategory(CategoryDTO categoryDTO) {
        if (categoryDTO.getParentId() != null && !categoryDTO.getParentId().isEmpty()) {
            if (!categoryRepository.existsById(categoryDTO.getParentId())) {
                throw new ResourceNotFoundException("Parent Category", "id", categoryDTO.getParentId());
            }
        }

        Category category = Category.builder()
                .name(categoryDTO.getName())
                .slug(generateSlug(categoryDTO.getName()))
                .parentId(categoryDTO.getParentId())
                .isActive(categoryDTO.getIsActive() != null ? categoryDTO.getIsActive() : true)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        Category savedCategory = categoryRepository.save(category);
        return toDTO(savedCategory);
    }

    @Override
    public CategoryDTO updateCategory(String id, CategoryDTO categoryDTO) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));

        if (categoryDTO.getParentId() != null && !categoryDTO.getParentId().isEmpty()) {
            if (!categoryRepository.existsById(categoryDTO.getParentId())) {
                throw new ResourceNotFoundException("Parent Category", "id", categoryDTO.getParentId());
            }
            if (categoryDTO.getParentId().equals(id)) {
                throw new IllegalArgumentException("Category cannot be its own parent");
            }
        }

        category.setName(categoryDTO.getName());
        if (categoryDTO.getSlug() != null && !categoryDTO.getSlug().isEmpty()) {
            category.setSlug(categoryDTO.getSlug());
        } else {
            category.setSlug(generateSlug(categoryDTO.getName()));
        }
        category.setParentId(categoryDTO.getParentId());
        if (categoryDTO.getIsActive() != null) {
            category.setIsActive(categoryDTO.getIsActive());
        }
        category.setUpdatedAt(Instant.now());

        Category updatedCategory = categoryRepository.save(category);
        return toDTO(updatedCategory);
    }

    @Override
    public void deleteCategory(String id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Category", "id", id);
        }
        categoryRepository.deleteById(id);
    }

    private CategoryDTO toDTO(Category category) {
        return CategoryDTO.builder()
                .id(category.getId())
                .name(category.getName())
                .slug(category.getSlug())
                .parentId(category.getParentId())
                .isActive(category.getIsActive())
                .build();
    }

    private String generateSlug(String name) {
        return name.toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .trim();
    }
}
