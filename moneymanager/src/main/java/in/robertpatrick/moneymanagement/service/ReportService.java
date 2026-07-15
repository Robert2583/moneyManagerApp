package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.dto.ExpenseDTO;
import in.robertpatrick.moneymanagement.dto.IncomeDTO;
import in.robertpatrick.moneymanagement.entity.ExpenseEntity;
import in.robertpatrick.moneymanagement.entity.IncomeEntity;
import in.robertpatrick.moneymanagement.repository.ExpenseRepository;
import in.robertpatrick.moneymanagement.repository.IncomeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;
    private final IncomeService incomeService;
    private final ExpenseService expenseService;

    public Map<String, Object> getReport(String period) {
        return getReport(period, null, null);
    }

    public Map<String, Object> getReport(String period, LocalDate customStartDate, LocalDate customEndDate) {
        boolean isCustomRange = customStartDate != null && customEndDate != null;
        LocalDate startDate;
        LocalDate endDate;
        if (isCustomRange) {
            if (customStartDate.isAfter(customEndDate)) {
                throw new IllegalArgumentException("startDate must not be after endDate");
            }
            startDate = customStartDate;
            endDate = customEndDate;
        } else {
            LocalDate[] range = getDateRange(period);
            startDate = range[0];
            endDate = range[1];
        }

        List<IncomeEntity> incomeEntities = incomeRepository.findByDateBetween(startDate, endDate);
        List<ExpenseEntity> expenseEntities = expenseRepository.findByDateBetween(startDate, endDate);

        List<IncomeDTO> incomes = incomeEntities.stream().map(incomeService::toDTO).toList();
        List<ExpenseDTO> expenses = expenseEntities.stream().map(expenseService::toDTO).toList();

        BigDecimal totalIncome = incomes.stream()
                .map(IncomeDTO::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalExpense = expenses.stream()
                .map(ExpenseDTO::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("period", isCustomRange ? "custom" : period);
        result.put("startDate", startDate);
        result.put("endDate", endDate);
        result.put("totalIncome", totalIncome);
        result.put("totalExpense", totalExpense);
        result.put("netBalance", totalIncome.subtract(totalExpense));
        result.put("incomes", incomes);
        result.put("expenses", expenses);
        return result;
    }

    private LocalDate[] getDateRange(String period) {
        LocalDate today = LocalDate.now();
        return switch (period != null ? period.toLowerCase() : "monthly") {
            case "daily" -> new LocalDate[]{today, today};
            case "weekly" -> new LocalDate[]{
                    today.with(DayOfWeek.MONDAY),
                    today.with(DayOfWeek.SUNDAY)
            };
            case "yearly" -> new LocalDate[]{
                    today.withDayOfYear(1),
                    today.withDayOfYear(today.lengthOfYear())
            };
            default -> new LocalDate[]{
                    today.withDayOfMonth(1),
                    today.withDayOfMonth(today.lengthOfMonth())
            };
        };
    }
}
