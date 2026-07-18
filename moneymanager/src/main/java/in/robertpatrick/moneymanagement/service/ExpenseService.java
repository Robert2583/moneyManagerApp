package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.dto.ExpenseDTO;
import in.robertpatrick.moneymanagement.entity.AuditAction;
import in.robertpatrick.moneymanagement.entity.CategoryEntity;
import in.robertpatrick.moneymanagement.entity.ExpenseEntity;
import in.robertpatrick.moneymanagement.entity.ProfileEntity;
import in.robertpatrick.moneymanagement.repository.CategoryRepository;
import in.robertpatrick.moneymanagement.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final CategoryRepository categoryRepository;
    private final ExpenseRepository expenseRepository;
    private final ProfileService profileService;
    private final AuditService auditService;

    // How many recent transactions the overview shows (regardless of calendar month)
    private static final int RECENT_LIMIT = 30;

    private boolean isAdmin() {
        return SecurityContextHolder.getContext().getAuthentication()
                .getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private boolean isAdminOrManager() {
        return SecurityContextHolder.getContext().getAuthentication()
                .getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_MANAGER"));
    }

    public ExpenseDTO addExpense(ExpenseDTO dto) {
        ProfileEntity profile = profileService.getCurrentProfile();
        CategoryEntity category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        ExpenseEntity newExpense = toEntity(dto, profile, category);
        newExpense = expenseRepository.save(newExpense);
        auditService.log(profile.getId(), profile.getEmail(),
                profile.getRole() != null ? profile.getRole().name() : "STAFF",
                AuditAction.EXPENSE_CREATED,
                "Expense", newExpense.getId(),
                "Added expense: " + newExpense.getName() + " (" + newExpense.getAmount() + ")", null);
        return toDTO(newExpense);
    }

    public List<ExpenseDTO> getRecentExpensesForCurrentUser() {
        if (isAdmin()) {
            return expenseRepository.findAll(Sort.by(Sort.Direction.DESC, "date"))
                    .stream().limit(RECENT_LIMIT).map(this::toDTO).toList();
        }
        ProfileEntity profile = profileService.getCurrentProfile();
        return expenseRepository.findByProfileIdOrderByDateDesc(profile.getId())
                .stream().limit(RECENT_LIMIT).map(this::toDTO).toList();
    }

    public void deleteExpense(Long expenseId) {
        ProfileEntity actor = profileService.getCurrentProfile();
        ExpenseEntity entity = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        if (!isAdmin()) {
            if (!entity.getProfile().getId().equals(actor.getId())) {
                throw new RuntimeException("Unauthorized to delete this expense");
            }
        }
        String expenseName = entity.getName();
        expenseRepository.delete(entity);
        auditService.log(actor.getId(), actor.getEmail(),
                actor.getRole() != null ? actor.getRole().name() : "STAFF",
                AuditAction.EXPENSE_DELETED,
                "Expense", expenseId,
                "Deleted expense: " + expenseName, null);
    }

    public List<ExpenseDTO> getLatest5ExpensesForCurrentUser() {
        if (isAdminOrManager()) {
            return expenseRepository.findTop5ByOrderByDateDesc()
                    .stream().map(this::toDTO).toList();
        }
        ProfileEntity profile = profileService.getCurrentProfile();
        return expenseRepository.findTop5ByProfileIdOrderByDateDesc(profile.getId())
                .stream().map(this::toDTO).toList();
    }

    public BigDecimal getTotalExpenseForCurrentUser() {
        if (isAdminOrManager()) {
            BigDecimal total = expenseRepository.findTotalAmount();
            return total != null ? total : BigDecimal.ZERO;
        }
        ProfileEntity profile = profileService.getCurrentProfile();
        BigDecimal total = expenseRepository.findTotalExpenseByProfileId(profile.getId());
        return total != null ? total : BigDecimal.ZERO;
    }

    public List<ExpenseDTO> filterExpenses(LocalDate startDate, LocalDate endDate, String keyword, Sort sort) {
        if (isAdminOrManager()) {
            return expenseRepository.findByDateBetweenAndNameContainingIgnoreCase(startDate, endDate, keyword, sort)
                    .stream().map(this::toDTO).toList();
        }
        ProfileEntity profile = profileService.getCurrentProfile();
        return expenseRepository.findByProfileIdAndDateBetweenAndNameContainingIgnoreCase(
                profile.getId(), startDate, endDate, keyword, sort)
                .stream().map(this::toDTO).toList();
    }

    public List<ExpenseDTO> getExpensesForUserOnDate(Long profileId, LocalDate date) {
        return expenseRepository.findByProfileIdAndDate(profileId, date)
                .stream().map(this::toDTO).toList();
    }

    private ExpenseEntity toEntity(ExpenseDTO dto, ProfileEntity profile, CategoryEntity category) {
        return ExpenseEntity.builder()
                .name(dto.getName())
                .icon(dto.getIcon())
                .amount(dto.getAmount())
                .date(dto.getDate())
                .profile(profile)
                .category(category)
                .build();
    }

    public ExpenseDTO toDTO(ExpenseEntity entity) {
        return ExpenseDTO.builder()
                .id(entity.getId())
                .name(entity.getName())
                .icon(entity.getIcon())
                .categoryId(entity.getCategory() != null ? entity.getCategory().getId() : null)
                .categoryName(entity.getCategory() != null ? entity.getCategory().getName() : "N/A")
                .amount(entity.getAmount())
                .date(entity.getDate())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
