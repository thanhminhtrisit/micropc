# Tài liệu: Luồng thiết kế (Flow) tính năng Product Variant, Build PC thủ công và Build PC bằng AI

Tài liệu này mô tả chi tiết các luồng (flow) từ UI đến Backend cho 3 tính năng chính trong hệ thống ProductService:
1. Lấy chi tiết Product Variant hiển thị lên UI.
2. Tự build PC (chọn từng linh kiện).
3. Build PC thông minh với AI (Dựa trên Nhu cầu/Loại PC và Ngân sách).

---

## 1. Flow: Lấy chi tiết Product Variant để hiển thị lên UI

### Mục tiêu
Cung cấp chi tiết một phiên bản cụ thể của sản phẩm (ví dụ: iPhone 15 - 256GB - Màu Đỏ) kèm theo giá, hình ảnh và tồn kho.

### Luồng xử lý (Sequence)
1. **[UI]** Người dùng truy cập vào trang chi tiết sản phẩm.
2. **[UI -> Backend]** Gọi API `GET /api/v1/products/{productId}/variants/{variantId}`.
3. **[Backend]** 
   - Truy vấn DB MongoDB collection `product_variants` bằng `variantId`.
   - Lấy thêm thông tin từ collection `products` (Product cha).
   - Truy vấn collection `product_variant_options` để lấy các thuộc tính cấu hình (màu sắc, dung lượng, v.v.).
4. **[Backend -> UI]** Trả về JSON bao gồm:
   ```json
   {
     "id": "variant-123",
     "productId": "prod-456",
     "name": "PC Intel Core i5 12400F",
     "sku": "SKU-123",
     "price": 15000000,
     "stockQuantity": 10,
     "images": ["url1", "url2"],
     "options": [
       {"name": "CPU", "value": "Core i5-12400F"},
       {"name": "RAM", "value": "16GB DDR4"}
     ]
   }
   ```
5. **[UI]** Render hình ảnh, giá bán và disabled các option đã hết hàng.

---

## 2. Flow: Build PC Bình thường (Add từng linh kiện gốc)

### Mục tiêu
Người dùng tự chọn lần lượt từng linh kiện để ráp thành 1 bộ PC hoàn chỉnh. Hệ thống phải đảm bảo tính tương thích (Compatibility).

### Luồng xử lý (Sequence)
1. **[UI]** Hiển thị màn hình "Tự Build PC" với các danh mục bắt buộc: `CPU`, `Mainboard`, `RAM`, `VGA`, `Ổ cứng (SSD/HDD)`, `Nguồn (PSU)`, `Vỏ Case`.
2. **[User]** Chọn **CPU** đầu tiên (Ví dụ: Intel Core i5-12400F).
3. **[UI -> Backend]** Gọi API lọc Mainboard tương thích: `GET /api/v1/products?category=mainboard&socket=LGA1700`.
4. **[User]** Chọn **Mainboard**.
5. **[UI -> Backend]** Gọi API lọc RAM: `GET /api/v1/products?category=ram&ddr_type=DDR4` (dựa trên thông số của Mainboard vừa chọn).
6. **[User]** Tiếp tục tuần tự cho đến khi chọn xong Nguồn (Công suất nguồn phải >= Tổng công suất CPU + VGA + 50W).
7. **[UI]** Cập nhật tổng tiền (Total Price) realtime sau mỗi lần add linh kiện.
8. **[UI -> Backend]** Nhấn "Thêm vào giỏ hàng" => Gọi API `POST /api/v1/cart/build-pc` truyền lên mảng `variantId` của các linh kiện đã chọn.

---

## 3. Flow: Build PC tích hợp AI (Dựa vào Type và Total Budget)

### Mục tiêu
Giúp người dùng không rành về công nghệ có ngay 1 bộ cấu hình tối ưu nhất theo **Loại nhu cầu** (Gaming, Văn phòng, Đồ họa) và **Ngân sách tối đa**.

### Luồng xử lý (Sequence)
1. **[UI]** Hiển thị giao diện nhập nhanh:
   - **Type (Nhu cầu):** Chơi game / Làm đồ họa / Học tập & Văn phòng.
   - **Budget (Ngân sách):** [         ] VNĐ (Ví dụ: 15,000,000 VNĐ).
   - **Các yêu cầu thêm (Tùy chọn):** Yêu cầu full LED RGB, Ưu tiên tản nhiệt nước, v.v.
2. **[UI -> Backend]** Submit form:
   `POST /api/v1/ai/suggest-pc`
   ```json
   {
     "type": "Gaming",
     "budget": 15000000,
     "note": "Cần cấu hình chơi mượt Valorant và LMHT, case có LED"
   }
   ```
3. **[Backend] Pre-processing (Chuẩn bị Data RAG/Context):**
   - Truy vấn CSDL MongoDB Database các linh kiện đang **In-Stock** (Còn hàng).
   - *Tối ưu:* Do prompt AI bị giới hạn token, hệ thống sử dụng **Vector DB** hoặc truy vấn Filter nhanh lọc ra list linh kiện (khoảng 30-50 món) sát với tầm giá Budget nhất.
4. **[Backend -> AI Provider]** Gắn vào Prompt Template và gọi LLM:
   - **System Prompt:** *"Bạn là một chuyên gia Build PC. Dùng danh sách linh kiện dạng JSON bằng cách lấy mã `variantId`. Hãy build một bộ PC hoàn chỉnh (CPU, Main, RAM, SSD, VGA, Nguồn, Case) cho mục đích {type} với giá kết hợp <= {budget}. Đảm bảo các linh kiện phải tương thích (cùng Socket, cùng loại RAM). Trả về duy nhất chuẩn cấu trúc JSON."*
   - **User Context:** Danh sách linh kiện JSON (ID, Name, Price, Specs, Category).
5. **[AI Provider -> Backend]** AI Schema Structured Trả về:
   ```json
   {
     "reasoning": "Với 15tr cho Gaming cấu hình này chọn i3-12100F và GTX 1650...",
     "totalPrice": 14500000,
     "components": [
       {"categoryId": "cpu", "variantId": "var-001"},
       {"categoryId": "mainboard", "variantId": "var-002"}
       // ...
     ]
   }
   ```
6. **[Backend]** Validation:
   - Map `variantId` lại DB để chắc chắn sản phẩm tồn tại và get giá thật ngay tại thời điểm hiện tại để tính lại `totalPrice` nhằm tránh LLM ảo giác (Hallucination).
7. **[Backend -> UI]** Trả về kết quả bộ máy tính đã được AI lựa chọn và đoạn văn bản phân tích (reasoning).
8. **[UI]** Render danh sách linh kiện giống như luồng tự Build PC và có nút "Add to Cart".

---

## 4. Các thư viện & Công nghệ đề xuất (Java Spring Boot)

Để implement các luồng trên một cách kiến trúc chuẩn và tốt nhất, dưới đây là các thư viện nên dùng:

### Cho phần Core API & Truy xuất dữ liệu
- **`spring-boot-starter-web`**: Xây dựng RESTful API.
- **`spring-boot-starter-data-mongodb`**: Tương tác với MongoDB (truy vấn linh kiện Product/Variant).
- **`spring-boot-starter-data-redis`**: (Tùy chọn) Cache danh mục linh kiện in-stock thường xuyên bằng Redis để đưa input vào AI cho nhanh chóng.

### Cho phần RAG & Tích hợp AI (Tuyệt đối quan trọng)
- **`Spring AI`** (Khuyến nghị) hoặc **`LangChain4j`**: Đây là 2 framework tốt nhất trên Java hiện tại để tích hợp LLM.
  - Hỗ trợ gọi API OpenAI, Google Gemini, Anthropic Claude.
  - Hỗ trợ **Structured Output** (Ép AI phải trả về JSON đúng format Class của bạn).
  - Hỗ trợ **PromptTemplate** dễ dàng chèn biến `{budget}` và `{type}`.
- **Model LLM khuyên dùng**: 
  - `gpt-4o-mini` (OpenAI) hoặc `gemini-1.5-flash` (Google): Nhanh, giá cực rẻ và suy luận đủ tốt cho bài toán chọn lọc linh kiện qua JSON.

### Ví dụ dependency Maven cho Spring AI (OpenAI)
```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
    <version>1.0.0-SNAPSHOT</version> <!-- Thay bằng version stable mới nhất -->
</dependency>
```

### Ví dụ Pseudo-code cho AI Service
```java
@Service
public class PcBuilderAiService {

    private final ChatClient chatClient;

    public PcBuilderAiService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public AiPcBuildResponse suggestPcBuild(String type, double budget) {
        // 1. Fetch available parts from DB (limit logic to avoid max tokens)
        String availableStockJson = getAvailableStockJson(budget); 
        
        // 2. Setup prompt
        String prompt = "Build a PC for " + type + " under " + budget + " VND. " +
                        "Choose from these items: " + availableStockJson;
                        
        // 3. Call AI with Structured Output
        return chatClient.prompt()
            .user(prompt)
            .call()
            .entity(AiPcBuildResponse.class); // Spring AI tự động ép về format JSON Object
    }
}
```
