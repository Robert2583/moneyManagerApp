package in.robertpatrick.moneymanagement.dto;

import in.robertpatrick.moneymanagement.entity.AuditAction;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AuditLogDTO {
    private Long id;
    private LocalDateTime timestamp;
    private Long actorId;
    private String actorEmail;
    private String actorRole;
    private AuditAction action;
    private String targetType;
    private Long targetId;
    private String description;
    private String ipAddress;
}
