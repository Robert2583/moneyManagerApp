package in.robertpatrick.moneymanagement.config;

import in.robertpatrick.moneymanagement.entity.ProfileEntity;
import in.robertpatrick.moneymanagement.entity.UserRole;
import in.robertpatrick.moneymanagement.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final ProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Value("${app.admin.fullName}")
    private String adminFullName;

    @Override
    public void run(String... args) {
        // Ensure the designated admin email always has ADMIN role and is active.
        // This repairs rows where is_active was NULL (from schema migrations) or role was reset.
        profileRepository.findByEmail(adminEmail).ifPresentOrElse(existing -> {
            boolean needsSave = false;
            if (existing.getRole() != UserRole.ADMIN) {
                existing.setRole(UserRole.ADMIN);
                needsSave = true;
            }
            if (!Boolean.TRUE.equals(existing.getIsActive())) {
                existing.setIsActive(true);
                needsSave = true;
            }
            if (needsSave) {
                profileRepository.save(existing);
                log.info("Repaired admin account: {} (role/isActive corrected)", adminEmail);
            }
        }, () -> {
            // No account with this email — create it fresh
            ProfileEntity admin = ProfileEntity.builder()
                    .fullName(adminFullName)
                    .email(adminEmail)
                    .password(passwordEncoder.encode(adminPassword))
                    .role(UserRole.ADMIN)
                    .isActive(true)
                    .build();
            profileRepository.save(admin);
            log.info("Seeded default admin account: {}", adminEmail);
        });

        // Also patch any user whose is_active was left NULL by an earlier migration.
        int patched = profileRepository.findAll().stream()
                .filter(p -> p.getIsActive() == null)
                .mapToInt(p -> { p.setIsActive(true); profileRepository.save(p); return 1; })
                .sum();
        if (patched > 0) {
            log.info("Patched {} user(s) with NULL is_active → true", patched);
        }
    }
}
