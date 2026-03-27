package com.sum25.chutanphat.orderservice.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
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
                .title("Order Service API")
                .description("Tài liệu OpenAPI cho OrderService")
                .version("v1.0.0");

        OpenAPI openAPI = new OpenAPI().info(info);

        if (serverUrlFromProp != null && !serverUrlFromProp.isBlank()) {
            openAPI.setServers(List.of(new Server().url(serverUrlFromProp).description("Configured Server")));
        }
        return openAPI;
    }
}
