package sum25.vohoangtrung.productservice.utils;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Annotation to automatically wrap the response in the standard ApiResponse structure.
 * Can be applied at the Controller class level (applies to all methods) or at Method level.
 */
@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
public @interface RestResponse {
    String message() default "Success";
}
