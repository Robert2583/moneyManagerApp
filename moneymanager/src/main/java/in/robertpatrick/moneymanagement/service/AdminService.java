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

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final ProfileService profileService;
    private final EmailService emailService;
    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    public List<AdminUserDTO> getAllUsers() {
        return profileRepository.findAll().stream().map(this::toDTO).toList();
    }

    public AdminUserDTO createUser(CreateUserDTO dto) {
        if (profileRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException("Email already in use");
        }
        UserRole role = dto.getRole() != null ? dto.getRole() : UserRole.STAFF;

        String rawOtp = generateOtp();
        ProfileEntity newUser = ProfileEntity.builder()
                .fullName(dto.getFullName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .profileImageUrl(dto.getProfileImageUrl())
                .role(role)
                .isActive(false)
                .pendingActivation(true)
                .otpCode(passwordEncoder.encode(rawOtp))
                .otpExpiry(LocalDateTime.now().plusMinutes(10))
                .build();

        newUser = profileRepository.save(newUser);
        sendOtpEmail(newUser.getEmail(), newUser.getFullName(), rawOtp);
        return toDTO(newUser);
    }

    public AdminUserDTO verifyOtp(Long userId, String rawOtp) {
        ProfileEntity user = profileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!Boolean.TRUE.equals(user.getPendingActivation())) {
            throw new RuntimeException("This user does not have a pending OTP activation");
        }
        if (user.getOtpCode() == null || user.getOtpExpiry() == null) {
            throw new RuntimeException("No OTP issued for this user — use Resend OTP");
        }
        if (LocalDateTime.now().isAfter(user.getOtpExpiry())) {
            throw new RuntimeException("OTP has expired — please use Resend OTP");
        }
        if (!passwordEncoder.matches(rawOtp, user.getOtpCode())) {
            throw new RuntimeException("Incorrect OTP");
        }

        user.setIsActive(true);
        user.setPendingActivation(false);
        user.setOtpCode(null);
        user.setOtpExpiry(null);
        return toDTO(profileRepository.save(user));
    }

    public AdminUserDTO resendOtp(Long userId) {
        ProfileEntity user = profileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!Boolean.TRUE.equals(user.getPendingActivation())) {
            throw new RuntimeException("This user is already activated");
        }

        String rawOtp = generateOtp();
        user.setOtpCode(passwordEncoder.encode(rawOtp));
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(10));
        profileRepository.save(user);
        sendOtpEmail(user.getEmail(), user.getFullName(), rawOtp);
        return toDTO(user);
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
        if (Boolean.TRUE.equals(user.getPendingActivation())) {
            throw new RuntimeException("User is pending OTP activation — use the OTP flow to activate");
        }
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

    // ── helpers ──────────────────────────────────────────────────────────────

    private String generateOtp() {
        int otp = 100000 + SECURE_RANDOM.nextInt(900000);
        return String.valueOf(otp);
    }

    private void sendOtpEmail(String email, String fullName, String rawOtp) {
        String subject = "Your Money Manager account activation OTP";
        String body = "Hello " + fullName + ",\n\n"
                + "Your account has been created by an administrator.\n\n"
                + "Your 6-digit activation OTP is:\n\n"
                + "    " + rawOtp + "\n\n"
                + "This OTP is valid for 10 minutes. Give it to your administrator to complete activation.\n\n"
                + "Best regards,\nMoney Manager Team";
        emailService.sendEmail(email, subject, body);
    }

    private AdminUserDTO toDTO(ProfileEntity entity) {
        return AdminUserDTO.builder()
                .id(entity.getId())
                .fullName(entity.getFullName())
                .email(entity.getEmail())
                .role(entity.getRole())
                .isActive(entity.getIsActive())
                .pendingActivation(entity.getPendingActivation())
                .profileImageUrl(entity.getProfileImageUrl())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
