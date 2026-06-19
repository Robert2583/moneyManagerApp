package in.robertpatrick.moneymanagement.dto;

import in.robertpatrick.moneymanagement.entity.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AdminUserDTO {
    private Long id;
    private String fullName;
    private String email;
    private UserRole role;
    private Boolean isActive;
    private Boolean pendingActivation;
    private String profileImageUrl;
    private LocalDateTime createdAt;
}
