package sum25.vohoangtrung.productservice.config;

import org.springframework.core.convert.converter.Converter;
import org.springframework.data.convert.ReadingConverter;
import sum25.vohoangtrung.productservice.document.Image;

@ReadingConverter
public class StringToImageConverter implements Converter<String, Image> {
    @Override
    public Image convert(String source) {
        if (source == null || source.trim().isEmpty()) {
            return null;
        }
        // Khởi tạo Image với URL là chuỗi cũ, publicId rỗng do ảnh cũ chưa quản lý qua Cloudinary
        return Image.builder().url(source).publicId("legacy-image").build();
    }
}
