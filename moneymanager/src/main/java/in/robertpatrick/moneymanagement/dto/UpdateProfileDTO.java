package in.robertpatrick.moneymanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class UpdateProfileDTO {

    private String fullName;
    private String email;
    private String profileImageUrl;
    private String currentPassword;
    private String newPassword;
}
