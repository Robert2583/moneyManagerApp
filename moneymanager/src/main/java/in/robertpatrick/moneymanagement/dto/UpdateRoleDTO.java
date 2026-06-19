package in.robertpatrick.moneymanagement.dto;

import in.robertpatrick.moneymanagement.entity.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateRoleDTO {
    private UserRole role;
}
