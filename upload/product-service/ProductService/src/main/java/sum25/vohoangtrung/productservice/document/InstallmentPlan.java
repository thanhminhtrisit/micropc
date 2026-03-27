package sum25.vohoangtrung.productservice.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;

@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Getter
@Setter
@Document(collection = "installment_plans")
public class InstallmentPlan extends AbstractEntity {
    private String name;
    private String provider; // e.g., "HomeCredit", "Fundiin"
    private Integer term; // e.g., 3, 6, 9, 12
    private Double interestRate; // e.g., 0.0, 1.5
    private Boolean isActive;
}
