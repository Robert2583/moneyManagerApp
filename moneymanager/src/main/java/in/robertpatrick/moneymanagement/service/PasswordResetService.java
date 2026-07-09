package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.entity.AuditAction;
import in.robertpatrick.moneymanagement.entity.PasswordResetTokenEntity;
import in.robertpatrick.moneymanagement.entity.ProfileEntity;
import in.robertpatrick.moneymanagement.repository.PasswordResetTokenRepository;
import in.robertpatrick.moneymanagement.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final ProfileRepository profileRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    @Value("${money.manager.frontend.url}")
    private String frontendUrl;

    public void initiatePasswordReset(String email) {
        ProfileEntity profile = profileRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No account found with this email address"));

        String token = UUID.randomUUID().toString();
        LocalDateTime expiryDate = LocalDateTime.now().plusHours(1);

        PasswordResetTokenEntity resetToken = PasswordResetTokenEntity.builder()
                .token(token)
                .profile(profile)
                .expiryDate(expiryDate)
                .build();

        passwordResetTokenRepository.save(resetToken);
        auditService.log(profile.getId(), profile.getEmail(),
                profile.getRole() != null ? profile.getRole().name() : "STAFF",
                AuditAction.PASSWORD_RESET_REQUESTED,
                "Password reset requested");

        String resetLink = frontendUrl + "/reset-password?token=" + token;
        String subject = "Password Reset Request - Money Manager";
        String body = "Hello " + profile.getFullName() + ",\n\n" +
                "We received a request to reset your password. Click the link below to reset your password:\n\n" +
                resetLink + "\n\n" +
                "This link will expire in 1 hour.\n\n" +
                "If you didn't request this, please ignore this email.\n\n" +
                "Best regards,\n" +
                "Money Manager Team";

        emailService.sendEmail(email, subject, body);
    }

    public void resetPassword(String token, String newPassword) {
        PasswordResetTokenEntity resetToken = passwordResetTokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired reset token"));

        if (resetToken.getIsUsed()) {
            throw new RuntimeException("This reset token has already been used");
        }

        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("This reset token has expired");
        }

        ProfileEntity profile = resetToken.getProfile();
        profile.setPassword(passwordEncoder.encode(newPassword));
        profileRepository.save(profile);

        resetToken.setIsUsed(true);
        passwordResetTokenRepository.save(resetToken);
        auditService.log(profile.getId(), profile.getEmail(),
                profile.getRole() != null ? profile.getRole().name() : "STAFF",
                AuditAction.PASSWORD_CHANGED,
                "Password reset completed via email link");

        try {
            emailService.sendEmail(
                    profile.getEmail(),
                    "Your Password Has Been Reset - Money Manager",
                    "Hello " + profile.getFullName() + ",\n\n" +
                    "Your password has been successfully reset.\n\n" +
                    "If you did not make this change, please contact support immediately " +
                    "as your account may be compromised.\n\n" +
                    "Best regards,\n" +
                    "Money Manager Team"
            );
        } catch (Exception ignored) {}
    }

    public boolean validateResetToken(String token) {
        return passwordResetTokenRepository.findByToken(token)
                .map(resetToken -> !resetToken.getIsUsed() && 
                     resetToken.getExpiryDate().isAfter(LocalDateTime.now()))
                .orElse(false);
    }
}
