package com.mss.api_gateway.fillter;

import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class AuthHeaderFilter implements WebFilter {
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        return ReactiveSecurityContextHolder.getContext()
                .map(SecurityContext::getAuthentication)
                .filter(auth -> auth instanceof JwtAuthenticationToken)
                .cast(JwtAuthenticationToken.class)
                .flatMap(jwtAuth -> {
                    Jwt jwt = jwtAuth.getToken();

                    // Extract claims
                    String userId = jwt.getSubject();                          // "sub"
                    String email = jwt.getClaimAsString("email");              // "email"
                    String preferredUsername = jwt.getClaimAsString("preferred_username");
                    String roles = extractRoles(jwt);                          // "Admin" or others

                    // Phân quyền: ADMIN có toàn quyền
                    if (roles.contains("ADMIN") || roles.contains("Admin")) {
                        return proceed(exchange, chain, userId, email, preferredUsername, roles);
                    }

                    // Kiểm tra chi tiết cho ProductService và các role khác
                    String path = exchange.getRequest().getURI().getPath();
                    String method = exchange.getRequest().getMethod().name();
                    boolean isGetMethod = method.equalsIgnoreCase("GET");

                    // 1. Các endpoint /admin/** yêu cầu ADMIN (TECH_STAFF không được vào)
                    if (path.contains("/admin") && !(roles.contains("ADMIN") || roles.contains("Admin"))) {
                        return Mono.error(new ResponseStatusException(HttpStatus.FORBIDDEN, "Access Denied: Admin role required for admin endpoints"));
                    }

                    // 2. Phân quyền cho TECH_STAFF và các role khác tại ProductService
                    boolean isProductOrBrandOrAttribute = path.startsWith("/api/v1/products") ||
                            path.startsWith("/api/v1/brands") ||
                            path.startsWith("/api/v1/variants") ||
                            path.startsWith("/api/v1/variant-options") ||
                            path.startsWith("/api/v1/product-variants");

                    if (isProductOrBrandOrAttribute && !isGetMethod) {
                        // TECH_STAFF có quyền quản lý product, brand, attribute
                        if (!(roles.contains("TECH_STAFF") || roles.contains("ADMIN") || roles.contains("Admin"))) {
                            return Mono.error(new ResponseStatusException(HttpStatus.FORBIDDEN, "Access Denied: Admin or Tech Staff role required for this operation"));
                        }
                    }

                    // 3. Các tài nguyên khác của ProductService (categories, product-items, etc.) chỉ dành cho ADMIN
                    boolean isOtherProductServiceResources = path.startsWith("/api/v1/categories") ||
                            path.startsWith("/api/v1/product-items") ||
                            path.startsWith("/api/v1/warranty-policies");

                    if (isOtherProductServiceResources && !isGetMethod) {
                        if (!(roles.contains("ADMIN") || roles.contains("Admin"))) {
                            return Mono.error(new ResponseStatusException(HttpStatus.FORBIDDEN, "Access Denied: Admin role required for this resource"));
                        }
                    }

                    // Mặc định cho các case khác (User, public GET...)
                    return proceed(exchange, chain, userId, email, preferredUsername, roles);
                })
                // Nếu không có JWT (public routes) → pass-through bình thường
                .switchIfEmpty(chain.filter(exchange));
    }

    private Mono<Void> proceed(ServerWebExchange exchange, WebFilterChain chain, String userId, String email, String preferredUsername, String roles) {
        // Mutate request: thêm headers cho backend services dùng
        ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                .header("X-User-Id", userId != null ? userId : "")
                .header("X-User-Email", email != null ? email : "")
                .header("X-User-Username", preferredUsername != null ? preferredUsername : "")
                .header("X-User-Roles", roles)
                .build();

        // Tạo exchange mới với request đã mutate
        ServerWebExchange mutatedExchange = exchange.mutate()
                .request(mutatedRequest)
                .build();

        return chain.filter(mutatedExchange);
    }

    private String extractRoles(Jwt jwt) {
        try {
            // 1. Check custom claim từ payload user cung cấp
            Object customRole = jwt.getClaim("http://schemas.microsoft.com/ws/2008/06/identity/claims/role");
            if (customRole instanceof String) {
                return (String) customRole;
            } else if (customRole instanceof List<?> roleList) {
                return roleList.stream().map(Object::toString).collect(Collectors.joining(","));
            }

            // 2. Check Keycloak realm_access roles (backward compatibility)
            Map<String, Object> realmAccess = jwt.getClaimAsMap("realm_access");
            if (realmAccess != null) {
                Object rolesObj = realmAccess.get("roles");
                if (rolesObj instanceof List<?> rolesList) {
                    return rolesList.stream()
                            .map(Object::toString)
                            .collect(Collectors.joining(","));
                }
            }

            return "";
        } catch (Exception e) {
            return "";
        }
    }
}
