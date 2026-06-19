package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.dto.AuditLogDTO;
import in.robertpatrick.moneymanagement.dto.ExpenseDTO;
import in.robertpatrick.moneymanagement.dto.IncomeDTO;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.OutputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;

@Service
public class ExcelService {

    public void writeIncomesToExcel(OutputStream os, List<IncomeDTO> incomes) throws IOException {
        try(Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Incomes");
            Row header = sheet.createRow(0);
            header.createCell(0).setCellValue("S.No");
            header.createCell(1).setCellValue("Name");
            header.createCell(2).setCellValue("Category");
            header.createCell(3).setCellValue("Amount");
            header.createCell(4).setCellValue("Date");
            IntStream.range(0, incomes.size())
                    .forEach(i -> {
                        IncomeDTO income = incomes.get(i);
                        Row row = sheet.createRow(i + 1);
                        row.createCell(0).setCellValue(i + 1);
                        row.createCell(1).setCellValue(income.getName() != null ? income.getName(): "N/A");
                        row.createCell(2).setCellValue(income.getCategoryId() != null ? income.getCategoryName(): "N/A");
                        row.createCell(3).setCellValue(income.getAmount() != null ? income.getAmount().doubleValue(): 0);
                        row.createCell(4).setCellValue(income.getDate() != null ? income.getDate().toString(): "N/A");
                    });
            workbook.write(os);
        }
    }

    public void writeReportToExcel(OutputStream os, List<IncomeDTO> incomes, List<ExpenseDTO> expenses,
                                    String period, LocalDate startDate, LocalDate endDate) throws IOException {
        try (Workbook workbook = new XSSFWorkbook()) {
            // Sheet 1: Summary
            Sheet summary = workbook.createSheet("Summary");
            String[][] summaryRows = {
                    {"Report Period", period != null ? period.toUpperCase() : ""},
                    {"From", startDate != null ? startDate.toString() : ""},
                    {"To", endDate != null ? endDate.toString() : ""},
                    {"Total Income", incomes.stream().map(IncomeDTO::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add).toPlainString()},
                    {"Total Expense", expenses.stream().map(ExpenseDTO::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add).toPlainString()},
                    {"Net Balance", incomes.stream().map(IncomeDTO::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add)
                            .subtract(expenses.stream().map(ExpenseDTO::getAmount)
                                    .reduce(BigDecimal.ZERO, BigDecimal::add))
                            .toPlainString()},
            };
            for (int i = 0; i < summaryRows.length; i++) {
                Row row = summary.createRow(i);
                row.createCell(0).setCellValue(summaryRows[i][0]);
                row.createCell(1).setCellValue(summaryRows[i][1]);
            }

            // Sheet 2: Incomes
            Sheet incomeSheet = workbook.createSheet("Incomes");
            Row incomeHeader = incomeSheet.createRow(0);
            incomeHeader.createCell(0).setCellValue("S.No");
            incomeHeader.createCell(1).setCellValue("Name");
            incomeHeader.createCell(2).setCellValue("Category");
            incomeHeader.createCell(3).setCellValue("Amount");
            incomeHeader.createCell(4).setCellValue("Date");
            IntStream.range(0, incomes.size()).forEach(i -> {
                IncomeDTO inc = incomes.get(i);
                Row row = incomeSheet.createRow(i + 1);
                row.createCell(0).setCellValue(i + 1);
                row.createCell(1).setCellValue(inc.getName() != null ? inc.getName() : "");
                row.createCell(2).setCellValue(inc.getCategoryName() != null ? inc.getCategoryName() : "N/A");
                row.createCell(3).setCellValue(inc.getAmount() != null ? inc.getAmount().doubleValue() : 0);
                row.createCell(4).setCellValue(inc.getDate() != null ? inc.getDate().toString() : "");
            });

            // Sheet 3: Expenses
            Sheet expenseSheet = workbook.createSheet("Expenses");
            Row expenseHeader = expenseSheet.createRow(0);
            expenseHeader.createCell(0).setCellValue("S.No");
            expenseHeader.createCell(1).setCellValue("Name");
            expenseHeader.createCell(2).setCellValue("Category");
            expenseHeader.createCell(3).setCellValue("Amount");
            expenseHeader.createCell(4).setCellValue("Date");
            IntStream.range(0, expenses.size()).forEach(i -> {
                ExpenseDTO exp = expenses.get(i);
                Row row = expenseSheet.createRow(i + 1);
                row.createCell(0).setCellValue(i + 1);
                row.createCell(1).setCellValue(exp.getName() != null ? exp.getName() : "");
                row.createCell(2).setCellValue(exp.getCategoryName() != null ? exp.getCategoryName() : "N/A");
                row.createCell(3).setCellValue(exp.getAmount() != null ? exp.getAmount().doubleValue() : 0);
                row.createCell(4).setCellValue(exp.getDate() != null ? exp.getDate().toString() : "");
            });

            workbook.write(os);
        }
    }

    public void writeAuditLogsToExcel(OutputStream os, List<AuditLogDTO> logs) throws IOException {
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Audit Logs");
            Row header = sheet.createRow(0);
            header.createCell(0).setCellValue("S.No");
            header.createCell(1).setCellValue("Timestamp");
            header.createCell(2).setCellValue("Actor Email");
            header.createCell(3).setCellValue("Actor Role");
            header.createCell(4).setCellValue("Action");
            header.createCell(5).setCellValue("Target Type");
            header.createCell(6).setCellValue("Target ID");
            header.createCell(7).setCellValue("Description");
            header.createCell(8).setCellValue("IP Address");
            IntStream.range(0, logs.size()).forEach(i -> {
                AuditLogDTO log = logs.get(i);
                Row row = sheet.createRow(i + 1);
                row.createCell(0).setCellValue(i + 1);
                row.createCell(1).setCellValue(log.getTimestamp() != null ? log.getTimestamp().toString() : "");
                row.createCell(2).setCellValue(log.getActorEmail() != null ? log.getActorEmail() : "");
                row.createCell(3).setCellValue(log.getActorRole() != null ? log.getActorRole() : "");
                row.createCell(4).setCellValue(log.getAction() != null ? log.getAction().name() : "");
                row.createCell(5).setCellValue(log.getTargetType() != null ? log.getTargetType() : "");
                row.createCell(6).setCellValue(log.getTargetId() != null ? log.getTargetId() : 0);
                row.createCell(7).setCellValue(log.getDescription() != null ? log.getDescription() : "");
                row.createCell(8).setCellValue(log.getIpAddress() != null ? log.getIpAddress() : "");
            });
            workbook.write(os);
        }
    }

    public void writeExpensesToExcel(OutputStream os, List<ExpenseDTO> expenses) throws IOException {
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Expenses");
            Row header = sheet.createRow(0);
            header.createCell(0).setCellValue("S.No");
            header.createCell(1).setCellValue("Name");
            header.createCell(2).setCellValue("Category");
            header.createCell(3).setCellValue("Amount");
            header.createCell(4).setCellValue("Date");
            IntStream.range(0, expenses.size())
                    .forEach(i -> {
                        ExpenseDTO expense = expenses.get(i);
                        Row row = sheet.createRow(i + 1);
                        row.createCell(0).setCellValue(i + 1); // Serial number
                        row.createCell(1).setCellValue(expense.getName() != null ? expense.getName() : "");
                        row.createCell(2)
                                .setCellValue(expense.getCategoryId() != null ? expense.getCategoryName() : "N/A");
                        row.createCell(3)
                                .setCellValue(expense.getAmount() != null ? expense.getAmount().doubleValue() : 0);
                        row.createCell(4).setCellValue(expense.getDate() != null ? expense.getDate().toString() : "");
                    });
            workbook.write(os);
        }
    }
}
