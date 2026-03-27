package sum25.vohoangtrung.productservice.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.service.DatabaseService;
import sum25.vohoangtrung.productservice.utils.RestResponse;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/system/database")
@RequiredArgsConstructor
@Tag(name = "System", description = "System and Database maintenance APIs")
@RestResponse
public class SystemController {

    private final DatabaseService databaseService;

    @DeleteMapping("/drop")
    @Operation(summary = "Drop all data", description = "Deletes all records from all collections in the database. Use with caution.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "All data dropped successfully"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, String>> dropAllData() {
        databaseService.dropAllData();
        return ResponseEntity.ok(Map.of("message", "All data has been dropped successfully"));
    }

    @PostMapping("/init")
    @Operation(summary = "Initialize sample data", description = "Seeds the database with initial categories, brands, products, and variants for testing purposes.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Sample data initialized successfully"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, String>> initSampleData() {
        databaseService.initSampleData();
        return ResponseEntity.ok(Map.of("message", "Sample data has been initialized successfully"));
    }
}
