package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.Brand;
import sum25.vohoangtrung.productservice.dto.BrandDTO;
import sum25.vohoangtrung.productservice.exception.ResourceNotFoundException;
import sum25.vohoangtrung.productservice.repository.BrandRepository;
import sum25.vohoangtrung.productservice.service.BrandService;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
@RequiredArgsConstructor
public class BrandServiceImpl implements BrandService {

    private final BrandRepository brandRepository;

    @Override
    public List<BrandDTO> getAllBrands() {
        return brandRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<BrandDTO> getAllAdmin(String search, Pageable pageable) {
        Page<Brand> brandPage;
        if (search != null && !search.trim().isEmpty()) {
            brandPage = brandRepository.findByNameContainingIgnoreCase(search.trim(), pageable);
        } else {
            brandPage = brandRepository.findAll(pageable);
        }
        return brandPage.map(this::toDTO);
    }

    @Override
    public BrandDTO getBrandById(String id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand", "id", id));
        return toDTO(brand);
    }

    @Override
    public BrandDTO getBrandBySlug(String slug) {
        Brand brand = brandRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Brand", "slug", slug));
        return toDTO(brand);
    }

    @Override
    public BrandDTO createBrand(BrandDTO brandDTO) {
        Brand brand = Brand.builder()
                .name(brandDTO.getName())
                .slug(generateSlug(brandDTO.getName()))
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        Brand savedBrand = brandRepository.save(brand);
        return toDTO(savedBrand);
    }

    @Override
    public BrandDTO updateBrand(String id, BrandDTO brandDTO) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand", "id", id));

        brand.setName(brandDTO.getName());
        if (brandDTO.getSlug() != null && !brandDTO.getSlug().isEmpty()) {
            brand.setSlug(brandDTO.getSlug());
        } else {
            brand.setSlug(generateSlug(brandDTO.getName()));
        }
        brand.setUpdatedAt(Instant.now());

        Brand updatedBrand = brandRepository.save(brand);
        return toDTO(updatedBrand);
    }

    @Override
    public void deleteBrand(String id) {
        if (!brandRepository.existsById(id)) {
            throw new ResourceNotFoundException("Brand", "id", id);
        }
        brandRepository.deleteById(id);
    }

    private BrandDTO toDTO(Brand brand) {
        return BrandDTO.builder()
                .id(brand.getId())
                .name(brand.getName())
                .slug(brand.getSlug())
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
