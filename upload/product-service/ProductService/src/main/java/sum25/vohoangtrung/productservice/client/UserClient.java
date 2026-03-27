package sum25.vohoangtrung.productservice.client;

import sum25.vohoangtrung.productservice.config.FeignClientInterceptor;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * Example UserClient to communicate with user-service.
 * Name must match application name of user-service registered in Eureka ("USER-SERVICE").
 */
@FeignClient(name = "USER-SERVICE", path = "/api/v1/users", configuration = FeignClientInterceptor.class)
public interface UserClient {

    // Add required API method signatures here when needed, e.g.:
    // @GetMapping("/{id}")
    // ResponseEntity<Object> getUserById(@PathVariable("id") String id);

}
