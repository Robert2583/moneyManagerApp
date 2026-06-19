package in.robertpatrick.moneymanagement.controller;

import in.robertpatrick.moneymanagement.dto.ExpenseDTO;
import in.robertpatrick.moneymanagement.dto.IncomeDTO;
import in.robertpatrick.moneymanagement.service.ExcelService;
import in.robertpatrick.moneymanagement.service.ReportService;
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

    @GetMapping
    public ResponseEntity<Map<String, Object>> getReport(
            @RequestParam(defaultValue = "monthly") String period) {
        return ResponseEntity.ok(reportService.getReport(period));
    }

    @GetMapping("/export")
    public void exportReport(
            @RequestParam(defaultValue = "monthly") String period,
            HttpServletResponse response) throws IOException {
        Map<String, Object> report = reportService.getReport(period);
        @SuppressWarnings("unchecked")
        List<IncomeDTO> incomes = (List<IncomeDTO>) report.get("incomes");
        @SuppressWarnings("unchecked")
        List<ExpenseDTO> expenses = (List<ExpenseDTO>) report.get("expenses");
        LocalDate startDate = (LocalDate) report.get("startDate");
        LocalDate endDate = (LocalDate) report.get("endDate");

        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setHeader("Content-Disposition",
                "attachment; filename=report_" + period + "_" + startDate + ".xlsx");
        excelService.writeReportToExcel(response.getOutputStream(), incomes, expenses, period, startDate, endDate);
    }
}
