package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.dto.AuditLogDTO;
import in.robertpatrick.moneymanagement.entity.AuditAction;
import in.robertpatrick.moneymanagement.entity.AuditLogEntity;
import in.robertpatrick.moneymanagement.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    /**
     * Fail-safe audit write. Never propagates exceptions — a logging failure
     * must never roll back or break the main operation.
     */
    public void log(Long actorId, String actorEmail, String actorRole,
                    AuditAction action,
                    String targetType, Long targetId,
                    String description, String ipAddress) {
        try {
            AuditLogEntity entry = AuditLogEntity.builder()
                    .timestamp(LocalDateTime.now())
                    .actorId(actorId)
                    .actorEmail(actorEmail)
                    .actorRole(actorRole)
                    .action(action)
                    .targetType(targetType)
                    .targetId(targetId)
                    .description(description)
                    .ipAddress(ipAddress)
                    .build();
            auditLogRepository.save(entry);
        } catch (Exception e) {
            log.warn("Audit log write failed (non-fatal): action={} actor={} error={}",
                    action, actorEmail, e.getMessage());
        }
    }

    /** Convenience overload — no target, no IP (e.g. background jobs, login events). */
    public void log(Long actorId, String actorEmail, String actorRole,
                    AuditAction action, String description) {
        log(actorId, actorEmail, actorRole, action, null, null, description, null);
    }

    public Page<AuditLogDTO> getAuditLogs(LocalDateTime from, LocalDateTime to,
                                           AuditAction action, Long actorId, Pageable pageable) {
        return auditLogRepository.filter(from, to, action, actorId, pageable).map(this::toDTO);
    }

    public List<AuditLogDTO> getAuditLogsForExport(LocalDateTime from, LocalDateTime to,
                                                    AuditAction action, Long actorId) {
        return auditLogRepository.filter(from, to, action, actorId, Pageable.unpaged())
                .getContent().stream().map(this::toDTO).toList();
    }

    private AuditLogDTO toDTO(AuditLogEntity e) {
        return AuditLogDTO.builder()
                .id(e.getId())
                .timestamp(e.getTimestamp())
                .actorId(e.getActorId())
                .actorEmail(e.getActorEmail())
                .actorRole(e.getActorRole())
                .action(e.getAction())
                .targetType(e.getTargetType())
                .targetId(e.getTargetId())
                .description(e.getDescription())
                .ipAddress(e.getIpAddress())
                .build();
    }
}
