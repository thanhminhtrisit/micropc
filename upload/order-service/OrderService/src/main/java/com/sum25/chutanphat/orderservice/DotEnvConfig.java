package com.sum25.chutanphat.orderservice;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;

public class DotEnvConfig {

    public static void loadEnv() {
        try (InputStream is = DotEnvConfig.class.getClassLoader().getResourceAsStream(".env")) {
            if (is == null) return;
            BufferedReader reader = new BufferedReader(new InputStreamReader(is));
            String line;
            while ((line = reader.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty() || line.startsWith("#")) continue;
                int idx = line.indexOf('=');
                if (idx > 0) {
                    String key = line.substring(0, idx).trim();
                    String value = line.substring(idx + 1).trim();
                    System.setProperty(key, value);
                }
            }
        } catch (Exception e) {
            System.err.println("[DotEnvConfig] Failed to load .env: " + e.getMessage());
        }
    }
}
