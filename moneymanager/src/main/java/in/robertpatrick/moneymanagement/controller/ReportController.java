package in.robertpatrick.moneymanagement.controller;

import in.robertpatrick.moneymanagement.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getReport(
            @RequestParam(defaultValue = "monthly") String period) {
        return ResponseEntity.ok(reportService.getReport(period));
    }
}
