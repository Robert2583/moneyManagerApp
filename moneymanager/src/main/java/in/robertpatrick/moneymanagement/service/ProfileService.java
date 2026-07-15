package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.dto.AuthDTO;
import in.robertpatrick.moneymanagement.dto.ProfileDTO;
import in.robertpatrick.moneymanagement.dto.UpdateProfileDTO;
import in.robertpatrick.moneymanagement.entity.ProfileEntity;
import in.robertpatrick.moneymanagement.entity.UserRole;
import in.robertpatrick.moneymanagement.repository.ProfileRepository;
import in.robertpatrick.moneymanagement.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    @Value("${app.activation.url}")
    private String activationURL;

    public ProfileDTO registerProfile(ProfileDTO profileDTO) {
        ProfileEntity newProfile = toEntity(profileDTO);
        newProfile.setActivationToken(UUID.randomUUID().toString());
        newProfile = profileRepository.save(newProfile);
        //send activation email
        String activationLink = activationURL+"/api/v1.0/activate?token=" + newProfile.getActivationToken();
        String subject = "Activate your Money Manager account";
        String body = "Click on the following link to activate your account: " + activationLink;
        emailService.sendEmail(newProfile.getEmail(), subject, body);
        return toDTO(newProfile);
    }

    public ProfileEntity toEntity(ProfileDTO profileDTO) {
        return ProfileEntity.builder()
                .id(profileDTO.getId())
                .fullName(profileDTO.getFullName())
                .email(profileDTO.getEmail())
                .password(passwordEncoder.encode(profileDTO.getPassword()))
                .profileImageUrl(profileDTO.getProfileImageUrl())
                .role(UserRole.STAFF)
                .createdAt(profileDTO.getCreatedAt())
                .updatedAt(profileDTO.getUpdatedAt())
                .build();
    }

    public ProfileDTO toDTO(ProfileEntity profileEntity) {
        return ProfileDTO.builder()
                .id(profileEntity.getId())
                .fullName(profileEntity.getFullName())
                .email(profileEntity.getEmail())
                .profileImageUrl(profileEntity.getProfileImageUrl())
                .role(profileEntity.getRole())
                .createdAt(profileEntity.getCreatedAt())
                .updatedAt(profileEntity.getUpdatedAt())
                .build();
    }

    public boolean activateProfile(String activationToken) {
        return profileRepository.findByActivationToken(activationToken)
                .map(profile -> {
                    profile.setIsActive(true);
                    profileRepository.save(profile);
                    return true;
                })
                .orElse(false);
    }

    public boolean isAccountActive(String email) {
        // Unknown emails fall through to normal authentication (which reports
        // "Invalid email or password") instead of the misleading "not active"
        // message that implies an account exists but isn't activated.
        return profileRepository.findByEmail(email)
                .map(p -> Boolean.TRUE.equals(p.getIsActive()))
                .orElse(true);
    }

    public ProfileEntity getCurrentProfile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return profileRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new UsernameNotFoundException("Profile not found with email: " + authentication.getName()));
    }

    public ProfileDTO getPublicProfile(String email) {
        ProfileEntity currentUser;
        if (email == null) {
            currentUser = getCurrentProfile();
        } else {
            currentUser = profileRepository.findByEmail(email)
                    .orElseThrow(() -> new UsernameNotFoundException("Profile not found with email: " + email));
        }

        return ProfileDTO.builder()
                .id(currentUser.getId())
                .fullName(currentUser.getFullName())
                .email(currentUser.getEmail())
                .profileImageUrl(currentUser.getProfileImageUrl())
                .role(currentUser.getRole())
                .createdAt(currentUser.getCreatedAt())
                .updatedAt(currentUser.getUpdatedAt())
                .build();
    }

    public Map<String, Object> authenticateAndGenerateToken(AuthDTO authDTO) {
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(authDTO.getEmail(), authDTO.getPassword()));
            ProfileEntity profile = profileRepository.findByEmail(authDTO.getEmail())
                    .orElseThrow(() -> new RuntimeException("Profile not found"));
            String role = profile.getRole() != null ? profile.getRole().name() : UserRole.STAFF.name();
            String token = jwtUtil.generateToken(authDTO.getEmail(), role);
            return Map.of(
                    "token", token,
                    "user", getPublicProfile(authDTO.getEmail())
            );
        } catch (Exception e) {
            throw new RuntimeException("Invalid email or password");
        }
    }

    public ProfileDTO updateProfile(UpdateProfileDTO updateProfileDTO) {
        ProfileEntity currentProfile = getCurrentProfile();

        if (updateProfileDTO.getFullName() != null && !updateProfileDTO.getFullName().trim().isEmpty()) {
            currentProfile.setFullName(updateProfileDTO.getFullName());
        }

        // Any authenticated user (STAFF, MANAGER, ADMIN) may update their own profile picture
        if (updateProfileDTO.getProfileImageUrl() != null && !updateProfileDTO.getProfileImageUrl().trim().isEmpty()) {
            currentProfile.setProfileImageUrl(updateProfileDTO.getProfileImageUrl());
        }

        if (updateProfileDTO.getEmail() != null && !updateProfileDTO.getEmail().trim().isEmpty()) {
            boolean isAdmin = SecurityContextHolder.getContext().getAuthentication()
                    .getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            if (!isAdmin) {
                // STAFF and MANAGER cannot change their email — silently skip any change
                if (!currentProfile.getEmail().equalsIgnoreCase(updateProfileDTO.getEmail())) {
                    throw new RuntimeException("Email address cannot be changed for your role");
                }
            } else if (!currentProfile.getEmail().equals(updateProfileDTO.getEmail())) {
                if (profileRepository.findByEmail(updateProfileDTO.getEmail()).isPresent()) {
                    throw new RuntimeException("Email already exists");
                }
                currentProfile.setEmail(updateProfileDTO.getEmail());
            }
        }

        if (updateProfileDTO.getNewPassword() != null && !updateProfileDTO.getNewPassword().trim().isEmpty()) {
            if (updateProfileDTO.getCurrentPassword() == null || updateProfileDTO.getCurrentPassword().trim().isEmpty()) {
                throw new RuntimeException("Current password is required to change password");
            }

            if (!passwordEncoder.matches(updateProfileDTO.getCurrentPassword(), currentProfile.getPassword())) {
                throw new RuntimeException("Current password is incorrect");
            }

            currentProfile.setPassword(passwordEncoder.encode(updateProfileDTO.getNewPassword()));
        }

        currentProfile = profileRepository.save(currentProfile);
        return toDTO(currentProfile);
    }
}
