package com.mss.api_gateway.config;

import com.mss.api_gateway.fillter.AuthHeaderFilter;

import java.util.Arrays;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.SecurityWebFiltersOrder;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;
@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    private final AuthHeaderFilter authHeaderFilter;

    public SecurityConfig(AuthHeaderFilter authHeaderFilter) {
        this.authHeaderFilter = authHeaderFilter;
    }

    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                .authorizeExchange(exchanges -> exchanges
                        // ===== Public =====
                        .pathMatchers("/auth/**").permitAll()
                        .pathMatchers("/actuator/**").permitAll()
                        .pathMatchers("/swagger-ui.html", "/swagger-ui/**",
                                "/webjars/**", "/v3/api-docs/**", "/docs/**").permitAll()

                        // ===== Product Service - public GET =====
                        .pathMatchers(HttpMethod.GET, "/api/v1/products/**").permitAll()
                        .pathMatchers(HttpMethod.GET, "/api/v1/brands/**").permitAll()
                        .pathMatchers(HttpMethod.GET, "/api/v1/categories/**").permitAll()
                        .pathMatchers(HttpMethod.GET, "/api/v1/variants/**").permitAll()
                        .pathMatchers(HttpMethod.GET, "/api/v1/variant-options/**").permitAll()
                        .pathMatchers(HttpMethod.GET, "/api/v1/product-variants/**").permitAll()
                        .pathMatchers(HttpMethod.GET, "/api/v1/product-items/**").permitAll()
                        .pathMatchers(HttpMethod.GET, "/api/v1/warranty-policies/**").permitAll()
                        .pathMatchers(HttpMethod.GET, "/api/v1/installment-plans/**").permitAll()

                        // ===== Product Service - AI (có thể public hoặc auth tùy bạn) =====
                        .pathMatchers("/api/v1/system/**").permitAll()
                        .pathMatchers("/api/v1/pc-builds/**").permitAll()

                        // VNPay callback endpoints - phải public vì browser redirect từ VNPay về không có JWT
                        .pathMatchers("/api/v1/payment/**").permitAll()
                        .pathMatchers("/api/v1/orders/checkout/confirm-stock/**").permitAll()

                        // ===== Order Service - cần auth =====
                        .pathMatchers("/api/v1/carts/**").authenticated()
                        .pathMatchers("/api/v1/cart-items/**").authenticated()
                        .pathMatchers("/api/v1/orders/**").authenticated()
                        .pathMatchers("/api/v1/order-items/**").authenticated()
                        .pathMatchers("/api/v1/promotions/**").authenticated()

                        // ===== User Service - cần auth =====
                        .pathMatchers("/api/v1/users/**").authenticated()
                        .pathMatchers("/api/v1/admin/**").authenticated()
                        .pathMatchers("/api/v1/internal/**").authenticated()

                        // ===== Permit Preflight CORS =====
                        .pathMatchers(HttpMethod.OPTIONS).permitAll()

                        // ===== Còn lại =====
                        .anyExchange().authenticated()
                )

                // Verify JWT qua Keycloak JWKS
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> {})
                )

                // Thêm AuthHeaderFilter SAU khi JWT đã verified
                .addFilterAfter(authHeaderFilter, SecurityWebFiltersOrder.AUTHENTICATION);

        return http.build();
    }

    @Bean
    public org.springframework.web.cors.reactive.CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.asList("http://localhost:5173"));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(Arrays.asList("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
