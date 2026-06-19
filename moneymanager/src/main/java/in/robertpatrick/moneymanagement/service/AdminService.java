package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.dto.AdminUserDTO;
import in.robertpatrick.moneymanagement.dto.CreateUserDTO;
import in.robertpatrick.moneymanagement.entity.ProfileEntity;
import in.robertpatrick.moneymanagement.entity.UserRole;
import in.robertpatrick.moneymanagement.repository.CategoryRepository;
import in.robertpatrick.moneymanagement.repository.ExpenseRepository;
import in.robertpatrick.moneymanagement.repository.IncomeRepository;
import in.robertpatrick.moneymanagement.repository.PasswordResetTokenRepository;
import in.robertpatrick.moneymanagement.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final ProfileService profileService;
    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;

    public List<AdminUserDTO> getAllUsers() {
        return profileRepository.findAll().stream().map(this::toDTO).toList();
    }

    public AdminUserDTO createUser(CreateUserDTO dto) {
        if (profileRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException("Email already in use");
        }
        UserRole role = dto.getRole() != null ? dto.getRole() : UserRole.STAFF;
        ProfileEntity newUser = ProfileEntity.builder()
                .fullName(dto.getFullName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .role(role)
                .isActive(true)
                .build();
        return toDTO(profileRepository.save(newUser));
    }

    public AdminUserDTO updateUserRole(Long userId, UserRole role) {
        ProfileEntity user = profileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(role);
        return toDTO(profileRepository.save(user));
    }

    public AdminUserDTO toggleUserStatus(Long userId) {
        ProfileEntity currentAdmin = profileService.getCurrentProfile();
        if (currentAdmin.getId().equals(userId)) {
            throw new RuntimeException("Cannot change your own account status");
        }
        ProfileEntity user = profileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsActive(!Boolean.TRUE.equals(user.getIsActive()));
        return toDTO(profileRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long userId) {
        ProfileEntity currentAdmin = profileService.getCurrentProfile();
        if (currentAdmin.getId().equals(userId)) {
            throw new RuntimeException("Cannot delete your own account");
        }
        ProfileEntity user = profileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        passwordResetTokenRepository.deleteByProfileId(userId);
        incomeRepository.deleteByProfileId(userId);
        expenseRepository.deleteByProfileId(userId);
        categoryRepository.deleteByProfileId(userId);
        profileRepository.delete(user);
    }

    private AdminUserDTO toDTO(ProfileEntity entity) {
        return AdminUserDTO.builder()
                .id(entity.getId())
                .fullName(entity.getFullName())
                .email(entity.getEmail())
                .role(entity.getRole())
                .isActive(entity.getIsActive())
                .profileImageUrl(entity.getProfileImageUrl())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
