package com.sum25.chutanphat.orderservice.utils;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.util.StringUtils;

import java.util.Base64;

public class AuthUtils {

    private static final String ADMIN_ROLE = "ADMIN";

    /**
     * Extracts the 'sub' claim (Keycloak User ID) from the Authorization Bearer token.
     * OrderService does not use full Spring Security, so we decode it manually.
     *
     * @param request the current HttpServletRequest
     * @return user ID as String, or null if token is missing or invalid
     */
    public static String getUserIdFromRequest(HttpServletRequest request) {
        // Prioritize header from Gateway
        String userId = request.getHeader("X-User-Id");
        if (userId != null && !userId.isBlank()) {
            return userId;
        }
        // Fallback: decode JWT (when called directly without Gateway)
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            String token = bearerToken.substring(7);
            return extractSubFromJwt(token);
        }
        return null;
    }

    /**
     * Checks whether the bearer token in the request contains the ADMIN role
     * inside the Keycloak {@code realm_access.roles} claim.
     *
     * Keycloak payload excerpt:
     * {@code "realm_access":{"roles":["ADMIN","default-roles-realm","offline_access"]}}
     *
     * @param request the current HttpServletRequest
     * @return true if the token carries the ADMIN role, false otherwise
     */
    public static boolean isAdminFromRequest(HttpServletRequest request) {
        // Prioritize header from Gateway
        String roles = request.getHeader("X-User-Roles");
        if (roles != null && !roles.isBlank()) {
            return roles.contains("ADMIN") || roles.contains("Admin");
        }
        // Fallback: decode JWT
        String bearerToken = request.getHeader("Authorization");
        if (!StringUtils.hasText(bearerToken) || !bearerToken.startsWith("Bearer ")) {
            return false;
        }
        String token = bearerToken.substring(7);
        try {
            String[] parts = token.split("\\.");
            if (parts.length < 2) return false;
            String payload = new String(Base64.getUrlDecoder().decode(parts[1]));
            // Locate "realm_access":{"roles":[...]}
            String realmAccessKey = "\"realm_access\"";
            int raIndex = payload.indexOf(realmAccessKey);
            if (raIndex == -1) return false;
            String rolesKey = "\"roles\"";
            int rolesIndex = payload.indexOf(rolesKey, raIndex);
            if (rolesIndex == -1) return false;
            int arrStart = payload.indexOf('[', rolesIndex);
            int arrEnd   = payload.indexOf(']', arrStart);
            if (arrStart == -1 || arrEnd == -1) return false;
            String rolesArray = payload.substring(arrStart, arrEnd + 1);
            // Check if ADMIN role is present in the array string
            return rolesArray.contains("\"" + ADMIN_ROLE + "\"");
        } catch (Exception e) {
            return false;
        }
    }

    private static String extractSubFromJwt(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length >= 2) {
                String payload = new String(Base64.getUrlDecoder().decode(parts[1]));
                // Simple regex or string manipulation to find "sub":"<userId>"
                // Example payload: {"sub":"12345-abcde","email":"user@example.com",...}
                String searchString = "\"sub\":\"";
                int startIndex = payload.indexOf(searchString);
                if (startIndex != -1) {
                    startIndex += searchString.length();
                    int endIndex = payload.indexOf("\"", startIndex);
                    if (endIndex != -1) {
                        return payload.substring(startIndex, endIndex);
                    }
                }
            }
        } catch (Exception e) {
            // Ignore parse errors, return null
        }
        return null;
    }
}

