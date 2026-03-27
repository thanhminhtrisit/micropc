package sum25.vohoangtrung.productservice.config;

import io.swagger.v3.oas.models.ExternalDocumentation;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Value("${springdoc.server-url:}")
    private String serverUrlFromProp;

    @Bean
    public OpenAPI baseOpenAPI() {
        Info info = new Info()
                .title("Product Service API")
                .description("Tài liệu OpenAPI cho ProductService")
                .version("v1.0.0")
                .contact(new Contact().name("VO HOANG TRUNG").email("contact@example.com"))
                .license(new License().name("Apache 2.0").url("https://www.apache.org/licenses/LICENSE-2.0.html"));

        OpenAPI openAPI = new OpenAPI()
                .info(info)
                .externalDocs(new ExternalDocumentation()
                        .description("Project README")
                        .url("https://example.com/readme"));

        if (serverUrlFromProp != null && !serverUrlFromProp.isBlank()) {
            openAPI.setServers(List.of(new Server().url(serverUrlFromProp).description("Configured Server")));
        }
        return openAPI;
    }
}
