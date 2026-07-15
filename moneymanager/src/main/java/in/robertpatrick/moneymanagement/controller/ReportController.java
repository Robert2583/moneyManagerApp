package in.robertpatrick.moneymanagement.controller;

import in.robertpatrick.moneymanagement.dto.ExpenseDTO;
import in.robertpatrick.moneymanagement.dto.IncomeDTO;
import in.robertpatrick.moneymanagement.entity.AuditAction;
import in.robertpatrick.moneymanagement.entity.ProfileEntity;
import in.robertpatrick.moneymanagement.service.AuditService;
import in.robertpatrick.moneymanagement.service.ExcelService;
import in.robertpatrick.moneymanagement.service.ProfileService;
import in.robertpatrick.moneymanagement.service.ReportService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final ExcelService excelService;
    private final ProfileService profileService;
    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getReport(
            @RequestParam(defaultValue = "monthly") String period,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {
        return ResponseEntity.ok(reportService.getReport(period, startDate, endDate));
    }

    @GetMapping("/export")
    public void exportReport(
            @RequestParam(defaultValue = "monthly") String period,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            HttpServletResponse response,
            HttpServletRequest request) throws IOException {
        Map<String, Object> report = reportService.getReport(period, startDate, endDate);
        @SuppressWarnings("unchecked")
        List<IncomeDTO> incomes = (List<IncomeDTO>) report.get("incomes");
        @SuppressWarnings("unchecked")
        List<ExpenseDTO> expenses = (List<ExpenseDTO>) report.get("expenses");
        String resolvedPeriod = (String) report.get("period");
        LocalDate resolvedStartDate = (LocalDate) report.get("startDate");
        LocalDate resolvedEndDate = (LocalDate) report.get("endDate");

        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setHeader("Content-Disposition",
                "attachment; filename=report_" + resolvedPeriod + "_" + resolvedStartDate + ".xlsx");
        excelService.writeReportToExcel(response.getOutputStream(), incomes, expenses, resolvedPeriod, resolvedStartDate, resolvedEndDate);

        ProfileEntity actor = profileService.getCurrentProfile();
        auditService.log(actor.getId(), actor.getEmail(),
                actor.getRole() != null ? actor.getRole().name() : "STAFF",
                AuditAction.REPORT_EXPORTED,
                "Report", null,
                "Exported " + resolvedPeriod + " report (" + resolvedStartDate + " to " + resolvedEndDate + ")",
                request.getRemoteAddr());
    }
}
