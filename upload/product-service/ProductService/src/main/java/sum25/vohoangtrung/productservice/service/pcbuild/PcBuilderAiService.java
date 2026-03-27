package sum25.vohoangtrung.productservice.service.pcbuild;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jetbrains.annotations.NotNull;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import sum25.vohoangtrung.productservice.dto.pcbuild.AiPcBuildRequest;
import sum25.vohoangtrung.productservice.dto.pcbuild.AiPcBuildResponse;
import sum25.vohoangtrung.productservice.service.ProductService;
import sum25.vohoangtrung.productservice.service.ProductVariantService;
import sum25.vohoangtrung.productservice.service.CategoryService;
import sum25.vohoangtrung.productservice.dto.ProductDTO;
import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.dto.CategoryDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;

import java.util.stream.Collectors;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

@Service
@Slf4j
@RequiredArgsConstructor
public class PcBuilderAiService {

    private final ChatClient chatClient;
    private final ProductService productService;
    private final ProductVariantService productVariantService;
    private final CategoryService categoryService;
    private final ObjectMapper objectMapper;

    public AiPcBuildResponse suggestPcBuild(AiPcBuildRequest request) {

        String userPrompt = getString(request);

        log.info("AI PC Build Request type={} budget={}", request.getType(), request.getBudget());

        try {
            String aiResult = chatClient.prompt()
                    .system("""
You are a professional PC hardware expert.

Your job:
- Build optimal PC configurations
- Ensure all parts are compatible
- Respect the budget strictly
- Return ONLY a raw JSON object. Do NOT include markdown code blocks like ```json or anything else.
""")
                    .user(userPrompt + "\n\nProvide the response strictly in this exact JSON format:\n" +
                          "{\n" +
                          "  \"reasoning\": \"Phân tích chia đoạn rõ ràng bằng ký tự xuống dòng (\\\\n), sử dụng gạch đầu dòng (-) và bôi đậm tên linh kiện (**Tên**) để người dùng dễ đọc nhất.\",\n" +
                          "  \"totalPrice\": number,\n" +
                          "  \"components\": [\n" +
                          "    { \"categoryId\": \"string\", \"variantId\": \"string\", \"name\": \"string\", \"price\": number }\n" +
                          "  ]\n" +
                          "}")
                    .call()
                    .content();

            log.info("Raw AI Response: {}", aiResult);
            
            if (aiResult == null) {
                throw new RuntimeException("AI Response was null");
            }

            // Clean up Markdown backticks if Gemini stubbornly adds them
            String cleanedJson = aiResult.trim();
            if (cleanedJson.startsWith("```json")) {
                cleanedJson = cleanedJson.substring(7);
            } else if (cleanedJson.startsWith("```")) {
                cleanedJson = cleanedJson.substring(3);
            }
            if (cleanedJson.endsWith("```")) {
                cleanedJson = cleanedJson.substring(0, cleanedJson.length() - 3);
            }

            AiPcBuildResponse aiResponse = objectMapper.readValue(cleanedJson.trim(), AiPcBuildResponse.class);

            if (aiResponse.getComponents() != null) {
                aiResponse.getComponents().forEach(comp -> {
                    if (comp.getVariantId() != null) {
                        try {
                            productVariantService.getById(comp.getVariantId()).ifPresent(variant -> {
                                if (variant.getStockQty() == null || variant.getStockQty() <= 0) {
                                    comp.setVariantId(null);
                                    comp.setName(comp.getName() + " [HẾT HÀNG]");
                                }
                            });
                        } catch (Exception ex) {
                            log.warn("Variant not found for ai component id {}", comp.getVariantId());
                            comp.setVariantId(null);
                            comp.setName(comp.getName() + " [HẾT HÀNG]");
                        }
                    }
                });
            }

            return aiResponse;

        } catch (Exception e) {
            log.error("AI PC Build Generation Error", e);
            throw new RuntimeException("AI Suggestion failed or context exceeded. Please try again: " + e.getMessage());
        }
    }

    @NotNull
    private String getString(AiPcBuildRequest request) {
        String availableStockJson = getRealAvailableStockJson(request.getBudget().doubleValue());

        return String.format("""
Build a PC configuration.

Type: %s
Budget: %s VND
Note: %s

Available components:
%s

Rules:
- Choose only from the provided components
- Ensure compatibility (CPU socket, RAM type)
- Do not exceed the budget
- Pick exactly one component per category.
- When generating the response output, you must return the exact `name` and `price` along with categoryId and variantId for each chosen component.
""",
                request.getType(),
                request.getBudget(),
                request.getNote(),
                availableStockJson
        );
    }

    private String getRealAvailableStockJson(double maxBudget) {
        Map<String, String> categoryMap = categoryService.getAllCategories().stream()
                .collect(Collectors.toMap(CategoryDTO::getId, CategoryDTO::getSlug));

        Map<String, ProductDTO> productMap = productService.getActiveProducts().stream()
                .collect(Collectors.toMap(ProductDTO::getId, p -> p));

        List<ProductVariant> allVariants = productVariantService.getAll();

        List<Map<String, Object>> components = new ArrayList<>();
        Map<String, Integer> categoryCount = new HashMap<>();

        for (ProductVariant variant : allVariants) {
            if (Boolean.TRUE.equals(variant.getIsActive()) && variant.getStockQty() != null && variant.getStockQty() > 0) {
                if (variant.getPrice() != null && variant.getPrice().doubleValue() <= maxBudget) {
                    ProductDTO product = productMap.get(variant.getProductId());
                    if (product != null) {
                        String categorySlug = categoryMap.getOrDefault(product.getCategoryId(), "unknown");
                        
                        int count = categoryCount.getOrDefault(categorySlug, 0);
                        if (count >= 15) continue; // Phục hồi thành 15 sản phẩm mỗi danh mục để AI có nhiều lựa chọn tối ưu
                        categoryCount.put(categorySlug, count + 1);
                        
                        Map<String, Object> comp = new HashMap<>();
                        comp.put("categoryId", categorySlug);
                        comp.put("variantId", variant.getId());
                        // include variant sku if we have multiple variants of same product
                        comp.put("name", product.getName() + (variant.getSku() != null ? (" " + variant.getSku()) : ""));
                        comp.put("price", variant.getPrice());
                        components.add(comp);
                    }
                }
            }
        }

        try {
            return objectMapper.writeValueAsString(components);
        } catch (JsonProcessingException e) {
            log.error("Error converting components to JSON for AI Context", e);
            return "[]";
        }
    }

    public String testAiConnection() {
        try {
            return chatClient.prompt().user("Hello, what model are you?").call().content();
        } catch (Exception e) {
            return "Error calling AI: " + e.getMessage();
        }
    }
}