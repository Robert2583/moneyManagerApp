package in.robertpatrick.moneymanagement.repository;

import in.robertpatrick.moneymanagement.entity.AuditAction;
import in.robertpatrick.moneymanagement.entity.AuditLogEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface AuditLogRepository
        extends JpaRepository<AuditLogEntity, Long>,
                JpaSpecificationExecutor<AuditLogEntity> {

    @Query("""
            SELECT a FROM AuditLogEntity a
            WHERE (:from     IS NULL OR a.timestamp >= :from)
              AND (:to       IS NULL OR a.timestamp <= :to)
              AND (:action   IS NULL OR a.action    =  :action)
              AND (:actorId  IS NULL OR a.actorId   =  :actorId)
            ORDER BY a.timestamp DESC
            """)
    Page<AuditLogEntity> filter(
            @Param("from")    LocalDateTime from,
            @Param("to")      LocalDateTime to,
            @Param("action")  AuditAction action,
            @Param("actorId") Long actorId,
            Pageable pageable);
}
