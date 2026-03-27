package sum25.vohoangtrung.productservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import sum25.vohoangtrung.productservice.config.FeignClientInterceptor;
import sum25.vohoangtrung.productservice.dto.pcbuild.PcBuildCartItemRequest;

@FeignClient(name = "ORDERSERVICE", path = "/api/v1", configuration = FeignClientInterceptor.class)
public interface OrderClient {

    @PatchMapping("/orders/by-pc-build/{pcBuildId}/assign-technician")
    ResponseEntity<Object> assignTechnicianByPcBuildId(
            @PathVariable("pcBuildId") String pcBuildId,
            @RequestParam("technicianId") String technicianId,
            @RequestParam("technicianName") String technicianName);

    @GetMapping("/carts/me")
    ResponseEntity<Object> getMyCart();

    @PostMapping("/cart-items")
    ResponseEntity<Object> createCartItem(@RequestBody PcBuildCartItemRequest request);
}
