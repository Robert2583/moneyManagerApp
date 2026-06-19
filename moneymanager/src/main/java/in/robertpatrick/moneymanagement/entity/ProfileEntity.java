package in.robertpatrick.moneymanagement.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "tbl_profiles")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProfileEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String fullName;
    @Column(unique = true)
    private String email;
    private String password;
    private String profileImageUrl;
    @Column(updatable = false)
    @CreationTimestamp
    private LocalDateTime createdAt;
    @UpdateTimestamp
    private LocalDateTime updatedAt;
    private Boolean isActive;
    private String activationToken;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "VARCHAR(20) DEFAULT 'STAFF'")
    private UserRole role;

    // OTP-based admin activation fields (null until admin creates user)
    @Column(columnDefinition = "VARCHAR(255) DEFAULT NULL")
    private String otpCode;

    @Column(columnDefinition = "DATETIME DEFAULT NULL")
    private LocalDateTime otpExpiry;

    @Column(columnDefinition = "BOOLEAN DEFAULT FALSE")
    private Boolean pendingActivation;

    @PrePersist
    public void prePersist() {
        if (this.isActive == null) {
            isActive = false;
        }
        if (this.role == null) {
            this.role = UserRole.STAFF;
        }
        if (this.pendingActivation == null) {
            this.pendingActivation = false;
        }
    }

}
