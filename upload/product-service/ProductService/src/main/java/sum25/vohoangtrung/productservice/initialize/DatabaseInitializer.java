package sum25.vohoangtrung.productservice.initialize;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import sum25.vohoangtrung.productservice.document.*;
import sum25.vohoangtrung.productservice.repository.*;
import sum25.vohoangtrung.productservice.service.DatabaseService;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Configuration
public class DatabaseInitializer {

    @Bean
    CommandLineRunner initDatabase(DatabaseService databaseService) {
        return args -> {
        //     databaseService.initSampleData();
        };
    }
}
