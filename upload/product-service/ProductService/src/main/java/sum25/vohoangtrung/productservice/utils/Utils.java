package sum25.vohoangtrung.productservice.utils;

public class Utils {
    public static String generateSlug(String input) {
        if (input == null) {
            return null;
        }
        // Convert to lowercase
        String slug = input.toLowerCase();
        // Replace spaces and special characters with hyphens
        slug = slug.replaceAll("[^a-z0-9]+", "-");
        // Remove leading and trailing hyphens
        slug = slug.replaceAll("^-+|-+$", "");
        return slug;
    }
}
