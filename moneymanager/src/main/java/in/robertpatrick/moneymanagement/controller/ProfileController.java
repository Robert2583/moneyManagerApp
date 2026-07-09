package in.robertpatrick.moneymanagement.controller;

import in.robertpatrick.moneymanagement.dto.AuthDTO;
import in.robertpatrick.moneymanagement.dto.ProfileDTO;
import in.robertpatrick.moneymanagement.dto.UpdateProfileDTO;
import in.robertpatrick.moneymanagement.entity.AuditAction;
import in.robertpatrick.moneymanagement.repository.ProfileRepository;
import in.robertpatrick.moneymanagement.service.AuditService;
import in.robertpatrick.moneymanagement.service.EmailService;
import in.robertpatrick.moneymanagement.service.ProfileService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final AuditService auditService;
    private final EmailService emailService;
    private final ProfileRepository profileRepository;

    @PostMapping("/register")
    public ResponseEntity<ProfileDTO> registerProfile(@RequestBody ProfileDTO profileDTO) {
        ProfileDTO registeredProfile = profileService.registerProfile(profileDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(registeredProfile);
    }

    @GetMapping("/activate")
    public ResponseEntity<String> activateProfile(@RequestParam String token) {
        boolean isActivated = profileService.activateProfile(token);
        if (isActivated) {
            return ResponseEntity.ok("Profile activated successfully");
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Activation token not found or already used");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody AuthDTO authDTO,
                                                      HttpServletRequest request) {
        String ip = request.getRemoteAddr();
        try {
            if (!profileService.isAccountActive(authDTO.getEmail())) {
                auditService.log(null, authDTO.getEmail(), null,
                        AuditAction.LOGIN_FAILURE,
                        null, null,
                        "Login denied — account inactive", ip);
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                        "message", "Account is not active. Please activate your account first."
                ));
            }
            Map<String, Object> response = profileService.authenticateAndGenerateToken(authDTO);
            // Resolve actor details for the audit entry
            profileRepository.findByEmail(authDTO.getEmail()).ifPresent(p ->
                auditService.log(p.getId(), p.getEmail(),
                        p.getRole() != null ? p.getRole().name() : "STAFF",
                        AuditAction.LOGIN_SUCCESS,
                        null, null, "Successful login", ip)
            );
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            auditService.log(null, authDTO.getEmail(), null,
                    AuditAction.LOGIN_FAILURE,
                    null, null,
                    "Login failed: " + e.getMessage(), ip);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                    "message", e.getMessage()
            ));
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<ProfileDTO> getPublicProfile() {
        ProfileDTO profileDTO = profileService.getPublicProfile(null);
        return ResponseEntity.ok(profileDTO);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody UpdateProfileDTO updateProfileDTO) {
        try {
            boolean passwordChanged = updateProfileDTO.getNewPassword() != null
                    && !updateProfileDTO.getNewPassword().trim().isEmpty();
            ProfileDTO updatedProfile = profileService.updateProfile(updateProfileDTO);
            String role = updatedProfile.getRole() != null ? updatedProfile.getRole().name() : "STAFF";
            auditService.log(updatedProfile.getId(), updatedProfile.getEmail(), role,
                    AuditAction.PROFILE_UPDATED,
                    "Profile", updatedProfile.getId(),
                    "Profile updated", null);
            if (passwordChanged) {
                auditService.log(updatedProfile.getId(), updatedProfile.getEmail(), role,
                        AuditAction.PASSWORD_CHANGED,
                        "Profile", updatedProfile.getId(),
                        "Password changed via profile settings", null);
                try {
                    emailService.sendEmail(
                            updatedProfile.getEmail(),
                            "Your Password Has Been Changed - Money Manager",
                            "Hello " + updatedProfile.getFullName() + ",\n\n" +
                            "Your password has been successfully changed.\n\n" +
                            "If you did not make this change, please contact support immediately " +
                            "as your account may be compromised.\n\n" +
                            "Best regards,\n" +
                            "Money Manager Team"
                    );
                } catch (Exception ignored) {}
            }
            return ResponseEntity.ok(updatedProfile);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
