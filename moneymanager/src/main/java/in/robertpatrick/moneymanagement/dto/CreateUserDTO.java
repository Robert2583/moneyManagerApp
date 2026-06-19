package in.robertpatrick.moneymanagement.dto;

import in.robertpatrick.moneymanagement.entity.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateUserDTO {
    private String fullName;
    private String email;
    private String password;
    private UserRole role;
    private String profileImageUrl;
}
