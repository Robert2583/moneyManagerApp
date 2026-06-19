package in.robertpatrick.moneymanagement.controller;

import in.robertpatrick.moneymanagement.dto.AuditLogDTO;
import in.robertpatrick.moneymanagement.entity.AuditAction;
import in.robertpatrick.moneymanagement.service.AuditService;
import in.robertpatrick.moneymanagement.service.ExcelService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/admin/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditService auditService;
    private final ExcelService excelService;

    @GetMapping
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogs(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) Long actorId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        LocalDateTime fromDt = from != null ? LocalDate.parse(from).atStartOfDay() : null;
        LocalDateTime toDt = to != null ? LocalDate.parse(to).atTime(23, 59, 59) : null;
        AuditAction auditAction = action != null && !action.isBlank() ? AuditAction.valueOf(action) : null;

        Page<AuditLogDTO> result = auditService.getAuditLogs(fromDt, toDt, auditAction, actorId,
                PageRequest.of(page, size));
        return ResponseEntity.ok(result);
    }

    @GetMapping("/export")
    public void exportAuditLogs(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) Long actorId,
            HttpServletResponse response) throws IOException {

        LocalDateTime fromDt = from != null ? LocalDate.parse(from).atStartOfDay() : null;
        LocalDateTime toDt = to != null ? LocalDate.parse(to).atTime(23, 59, 59) : null;
        AuditAction auditAction = action != null && !action.isBlank() ? AuditAction.valueOf(action) : null;

        List<AuditLogDTO> logs = auditService.getAuditLogsForExport(fromDt, toDt, auditAction, actorId);
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setHeader("Content-Disposition",
                "attachment; filename=audit_logs_" + LocalDate.now() + ".xlsx");
        excelService.writeAuditLogsToExcel(response.getOutputStream(), logs);
    }
}
