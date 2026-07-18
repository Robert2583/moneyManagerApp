package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.dto.IncomeDTO;
import in.robertpatrick.moneymanagement.entity.AuditAction;
import in.robertpatrick.moneymanagement.entity.CategoryEntity;
import in.robertpatrick.moneymanagement.entity.IncomeEntity;
import in.robertpatrick.moneymanagement.entity.ProfileEntity;
import in.robertpatrick.moneymanagement.repository.CategoryRepository;
import in.robertpatrick.moneymanagement.repository.IncomeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class IncomeService {

    private final CategoryRepository categoryRepository;
    private final IncomeRepository incomeRepository;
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

    public IncomeDTO addIncome(IncomeDTO dto) {
        ProfileEntity profile = profileService.getCurrentProfile();
        CategoryEntity category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        IncomeEntity newIncome = toEntity(dto, profile, category);
        newIncome = incomeRepository.save(newIncome);
        auditService.log(profile.getId(), profile.getEmail(),
                profile.getRole() != null ? profile.getRole().name() : "STAFF",
                AuditAction.INCOME_CREATED,
                "Income", newIncome.getId(),
                "Added income: " + newIncome.getName() + " (" + newIncome.getAmount() + ")", null);
        return toDTO(newIncome);
    }

    public List<IncomeDTO> getRecentIncomesForCurrentUser() {
        if (isAdmin()) {
            return incomeRepository.findAll(Sort.by(Sort.Direction.DESC, "date"))
                    .stream().limit(RECENT_LIMIT).map(this::toDTO).toList();
        }
        ProfileEntity profile = profileService.getCurrentProfile();
        return incomeRepository.findByProfileIdOrderByDateDesc(profile.getId())
                .stream().limit(RECENT_LIMIT).map(this::toDTO).toList();
    }

    public void deleteIncome(Long incomeId) {
        ProfileEntity actor = profileService.getCurrentProfile();
        IncomeEntity entity = incomeRepository.findById(incomeId)
                .orElseThrow(() -> new RuntimeException("Income not found"));
        if (!isAdmin()) {
            if (!entity.getProfile().getId().equals(actor.getId())) {
                throw new RuntimeException("Unauthorized to delete this income");
            }
        }
        String incomeName = entity.getName();
        incomeRepository.delete(entity);
        auditService.log(actor.getId(), actor.getEmail(),
                actor.getRole() != null ? actor.getRole().name() : "STAFF",
                AuditAction.INCOME_DELETED,
                "Income", incomeId,
                "Deleted income: " + incomeName, null);
    }

    public List<IncomeDTO> getLatest5IncomesForCurrentUser() {
        if (isAdminOrManager()) {
            return incomeRepository.findTop5ByOrderByDateDesc()
                    .stream().map(this::toDTO).toList();
        }
        ProfileEntity profile = profileService.getCurrentProfile();
        return incomeRepository.findTop5ByProfileIdOrderByDateDesc(profile.getId())
                .stream().map(this::toDTO).toList();
    }

    public BigDecimal getTotalIncomeForCurrentUser() {
        if (isAdminOrManager()) {
            BigDecimal total = incomeRepository.findTotalAmount();
            return total != null ? total : BigDecimal.ZERO;
        }
        ProfileEntity profile = profileService.getCurrentProfile();
        BigDecimal total = incomeRepository.findTotalExpenseByProfileId(profile.getId());
        return total != null ? total : BigDecimal.ZERO;
    }

    public List<IncomeDTO> filterIncomes(LocalDate startDate, LocalDate endDate, String keyword, Sort sort) {
        if (isAdminOrManager()) {
            return incomeRepository.findByDateBetweenAndNameContainingIgnoreCase(startDate, endDate, keyword, sort)
                    .stream().map(this::toDTO).toList();
        }
        ProfileEntity profile = profileService.getCurrentProfile();
        return incomeRepository.findByProfileIdAndDateBetweenAndNameContainingIgnoreCase(
                profile.getId(), startDate, endDate, keyword, sort)
                .stream().map(this::toDTO).toList();
    }

    private IncomeEntity toEntity(IncomeDTO dto, ProfileEntity profile, CategoryEntity category) {
        return IncomeEntity.builder()
                .name(dto.getName())
                .icon(dto.getIcon())
                .amount(dto.getAmount())
                .date(dto.getDate())
                .profile(profile)
                .category(category)
                .build();
    }

    public IncomeDTO toDTO(IncomeEntity entity) {
        return IncomeDTO.builder()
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
