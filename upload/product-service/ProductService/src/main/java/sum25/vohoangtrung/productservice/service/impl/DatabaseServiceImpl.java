package sum25.vohoangtrung.productservice.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import sum25.vohoangtrung.productservice.document.*;
import sum25.vohoangtrung.productservice.repository.*;
import sum25.vohoangtrung.productservice.service.DatabaseService;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DatabaseServiceImpl implements DatabaseService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final BrandRepository brandRepository;
    private final CategoryRepository categoryRepository;
    private final VariantRepository variantRepository;
    private final VariantOptionRepository variantOptionRepository;
    private final ProductVariantOptionRepository productVariantOptionRepository;
    private final PcBuildRepository pcBuildRepository;
    private final PcBuildItemRepository pcBuildItemRepository;
    private final PcTypeRepository pcTypeRepository;
    private final PcTypeSlotRepository pcTypeSlotRepository;
    private final ProductItemRepository productItemRepository;
    private final WarrantyPolicyRepository warrantyPolicyRepository;

    @Override
    public void dropAllData() {
        log.info("Dropping all data from database...");
        productRepository.deleteAll();
        productVariantRepository.deleteAll();
        brandRepository.deleteAll();
        categoryRepository.deleteAll();
        variantRepository.deleteAll();
        variantOptionRepository.deleteAll();
        productVariantOptionRepository.deleteAll();
        pcBuildRepository.deleteAll();
        pcBuildItemRepository.deleteAll();
        pcTypeRepository.deleteAll();
        pcTypeSlotRepository.deleteAll();
        productItemRepository.deleteAll();
        warrantyPolicyRepository.deleteAll();
        log.info("Finished dropping all data.");
    }

    @Override
    public void initSampleData() {
        if (brandRepository.count() > 0) {
            log.info("✅ Database already initialized. Skipping mock data creation.");
            return;
        }

        log.info("🚀 Starting mock data initialization via DatabaseService...");
        java.time.Instant now = java.time.Instant.now();
        java.time.LocalDateTime nowLocal = java.time.LocalDateTime.now();

        // ========== 1. TẠO BRANDS ==========
        Brand dell = brandRepository.save(Brand.builder().name("Dell").slug("dell").createdAt(now).updatedAt(now).build());
        Brand asus = brandRepository.save(Brand.builder().name("ASUS").slug("asus").createdAt(now).updatedAt(now).build());
        Brand apple = brandRepository.save(Brand.builder().name("Apple").slug("apple").createdAt(now).updatedAt(now).build());
        Brand msi = brandRepository.save(Brand.builder().name("MSI").slug("msi").createdAt(now).updatedAt(now).build());
        Brand intel = brandRepository.save(Brand.builder().name("Intel").slug("intel").createdAt(now).updatedAt(now).build());
        Brand amd = brandRepository.save(Brand.builder().name("AMD").slug("amd").createdAt(now).updatedAt(now).build());
        Brand nvidia = brandRepository.save(Brand.builder().name("NVIDIA").slug("nvidia").createdAt(now).updatedAt(now).build());
        Brand corsair = brandRepository.save(Brand.builder().name("Corsair").slug("corsair").createdAt(now).updatedAt(now).build());
        Brand gigabyte = brandRepository.save(Brand.builder().name("Gigabyte").slug("gigabyte").createdAt(now).updatedAt(now).build());
        Brand samsung = brandRepository.save(Brand.builder().name("Samsung").slug("samsung").createdAt(now).updatedAt(now).build());
        Brand gskill = brandRepository.save(Brand.builder().name("G.Skill").slug("gskill").createdAt(now).updatedAt(now).build());
        Brand kingston = brandRepository.save(Brand.builder().name("Kingston").slug("kingston").createdAt(now).updatedAt(now).build());
        Brand wd = brandRepository.save(Brand.builder().name("Western Digital").slug("wd").createdAt(now).updatedAt(now).build());
        Brand nzxt = brandRepository.save(Brand.builder().name("NZXT").slug("nzxt").createdAt(now).updatedAt(now).build());
        Brand coolermaster = brandRepository.save(Brand.builder().name("CoolerMaster").slug("coolermaster").createdAt(now).updatedAt(now).build());
        Brand noctua = brandRepository.save(Brand.builder().name("Noctua").slug("noctua").createdAt(now).updatedAt(now).build());
        Brand deepcool = brandRepository.save(Brand.builder().name("Deepcool").slug("deepcool").createdAt(now).updatedAt(now).build());
        Brand lianli = brandRepository.save(Brand.builder().name("Lian Li").slug("lianli").createdAt(now).updatedAt(now).build());
        Brand seasonic = brandRepository.save(Brand.builder().name("Seasonic").slug("seasonic").createdAt(now).updatedAt(now).build());
        log.info("✅ Created brands");

        // ========== 2. TẠO CATEGORIES ==========
        Category laptopCat = categoryRepository.save(Category.builder().name("Laptop").slug("laptop").isActive(true).createdAt(now).updatedAt(now).build());
        Category cpuCat = categoryRepository.save(Category.builder().name("CPU").slug("cpu").isActive(true).createdAt(now).updatedAt(now).build());
        Category mainCat = categoryRepository.save(Category.builder().name("MAINBOARD").slug("mainboard").isActive(true).createdAt(now).updatedAt(now).build());
        Category ramCat = categoryRepository.save(Category.builder().name("RAM").slug("ram").isActive(true).createdAt(now).updatedAt(now).build());
        Category vgaCat = categoryRepository.save(Category.builder().name("VGA").slug("vga").isActive(true).createdAt(now).updatedAt(now).build());
        Category storeCat = categoryRepository.save(Category.builder().name("STORAGE").slug("storage").isActive(true).createdAt(now).updatedAt(now).build());
        Category psuCat = categoryRepository.save(Category.builder().name("PSU").slug("psu").isActive(true).createdAt(now).updatedAt(now).build());
        Category caseCat = categoryRepository.save(Category.builder().name("CASE").slug("case").isActive(true).createdAt(now).updatedAt(now).build());
        Category coolerCat = categoryRepository.save(Category.builder().name("COOLER").slug("cooler").isActive(true).createdAt(now).updatedAt(now).build());
        log.info("✅ Created categories");

        // ========== 3. TẠO VARIANT TYPES & OPTIONS ==========
        Variant ramType = variantRepository.save(Variant.builder().name("RAM").createdAt(now).updatedAt(now).build());
        VariantOption ram16gb = variantOptionRepository.save(VariantOption.builder().variantId(ramType.getId()).value("16GB").sortOrder(1).createdAt(now).updatedAt(now).build());
        
        // ========== 4. TẠO PRODUCTS (10 cái mỗi loại) ==========
        seedComponents(cpuCat, "CPU", 10, List.of(intel, amd), now);
        seedComponents(mainCat, "Mainboard", 10, List.of(asus, msi, gigabyte), now);
        seedComponents(ramCat, "RAM", 10, List.of(corsair, gskill, kingston), now);
        seedComponents(vgaCat, "Graphics Card", 10, List.of(asus, msi, gigabyte, nvidia), now);
        seedComponents(storeCat, "SSD/HDD", 10, List.of(samsung, wd, kingston), now);
        seedComponents(psuCat, "Power Supply", 10, List.of(corsair, seasonic, coolermaster), now);
        seedComponents(caseCat, "Case", 10, List.of(lianli, nzxt, corsair, msi), now);
        seedComponents(coolerCat, "Cooler", 10, List.of(corsair, noctua, deepcool, nzxt), now);

        // Laptops (10 cái cho mỗi hãng lớn)
        List<Brand> laptopBrands = List.of(dell, asus, apple, msi, gigabyte, samsung);
        for (Brand b : laptopBrands) {
            seedLaptops(laptopCat, b, 10, now);
        }

        log.info("✅ Seeded 80 PC components and {} laptops", laptopBrands.size() * 10);

        // ========== 5. WARRANTY ==========
        WarrantyPolicy wp = warrantyPolicyRepository.save(WarrantyPolicy.builder().name("Bảo hành 36 tháng").durationMonths(36).terms("Bảo hành 1:1").provider("Hãng").brandId(asus.getId()).createdAt(now).updatedAt(now).build());
        
        // Lấy đại 1 variant để seed warranty
        ProductVariant randomVar = productVariantRepository.findAll().get(0);

        log.info("🎉 MOCK DATA INITIALIZATION COMPLETED!");
    }

    private void seedLaptops(Category cat, Brand brand, int count, java.time.Instant now) {
        for (int i = 1; i <= count; i++) {
            String name = brand.getName() + " Laptop " + i;
            String slug = ("laptop-" + brand.getSlug() + "-" + i).toLowerCase();
            
            Product p = productRepository.save(Product.builder()
                    .categoryId(cat.getId())
                    .brandId(brand.getId())
                    .name(name)
                    .slug(slug)
                    .description("Premium laptop from " + brand.getName() + ". Version " + i)
                    .isActive(true)
                    .createdAt(now).updatedAt(now).build());
            
            productVariantRepository.save(ProductVariant.builder()
                    .productId(p.getId())
                    .sku((brand.getSlug().toUpperCase() + "-LPT-" + i))
                    .price(new BigDecimal(15000000 + (i * 2000000)))
                    .stockQty(10 + i)
                    .isActive(true)
                    .createdAt(now).updatedAt(now).build());
        }
    }

    private void seedComponents(Category cat, String typeName, int count, List<Brand> brands, java.time.Instant now) {
        for (int i = 1; i <= count; i++) {
            Brand brand = brands.get((i - 1) % brands.size());
            String name = brand.getName() + " " + typeName + " " + i;
            String slug = (cat.getSlug() + "-" + brand.getSlug() + "-" + i).toLowerCase();
            
            Product p = productRepository.save(Product.builder()
                    .categoryId(cat.getId())
                    .brandId(brand.getId())
                    .name(name)
                    .slug(slug)
                    .description("High performance " + typeName + " from " + brand.getName() + ". Model number " + i)
                    .isActive(true)
                    .createdAt(now).updatedAt(now).build());
            
            productVariantRepository.save(ProductVariant.builder()
                    .productId(p.getId())
                    .sku((cat.getName() + "-" + brand.getSlug() + "-" + i).toUpperCase())
                    .price(new BigDecimal(2000000 + (i * 1000000)))
                    .stockQty(20 + i)
                    .isActive(true)
                    .createdAt(now).updatedAt(now).build());
        }
    }
}
