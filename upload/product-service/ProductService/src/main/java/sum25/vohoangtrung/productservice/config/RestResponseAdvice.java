package sum25.vohoangtrung.productservice.config;

import org.springframework.core.MethodParameter;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpResponse;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;
import sum25.vohoangtrung.productservice.dto.ApiResponse;
import sum25.vohoangtrung.productservice.utils.RestResponse;

@RestControllerAdvice
public class RestResponseAdvice implements ResponseBodyAdvice<Object> {

    @Override
    public boolean supports(MethodParameter returnType, Class<? extends HttpMessageConverter<?>> converterType) {
        // Check if the method or its defining class has the @RestResponse annotation
        boolean hasMethodAnnotation = returnType.hasMethodAnnotation(RestResponse.class);
        boolean hasClassAnnotation = returnType.getDeclaringClass().isAnnotationPresent(RestResponse.class);
        return hasMethodAnnotation || hasClassAnnotation;
    }

    @Override
    public Object beforeBodyWrite(Object body, MethodParameter returnType, MediaType selectedContentType,
                                  Class<? extends HttpMessageConverter<?>> selectedConverterType,
                                  ServerHttpRequest request, ServerHttpResponse response) {
                                      
        // If the body is already an ApiResponse, avoid double wrapping
        if (body instanceof ApiResponse) {
            return body;
        }

        int statusCode = 200;
        if (response instanceof ServletServerHttpResponse servletResponse) {
            statusCode = servletResponse.getServletResponse().getStatus();
        }
        
        // Find the annotation to extract the custom message if provided
        sum25.vohoangtrung.productservice.utils.ResponseMessage responseMessage = returnType.getMethodAnnotation(sum25.vohoangtrung.productservice.utils.ResponseMessage.class);
        RestResponse methodAnnotation = returnType.getMethodAnnotation(RestResponse.class);
        RestResponse classAnnotation = returnType.getDeclaringClass().getAnnotation(RestResponse.class);
        
        String message = "Success";
        if (responseMessage != null) {
            message = responseMessage.value();
        } else if (methodAnnotation != null && !methodAnnotation.message().equals("Success")) {
            message = methodAnnotation.message();
        } else if (classAnnotation != null && !classAnnotation.message().equals("Success")) {
            message = classAnnotation.message();
        }
        
        return ApiResponse.builder()
                .statusCode(statusCode)
                .success(statusCode >= 200 && statusCode < 300)
                .message(message)
                .data(body)
                .build();
    }
}
