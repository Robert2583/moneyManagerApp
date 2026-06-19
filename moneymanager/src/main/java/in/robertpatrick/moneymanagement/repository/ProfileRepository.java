package in.robertpatrick.moneymanagement.repository;

import in.robertpatrick.moneymanagement.entity.ProfileEntity;
import in.robertpatrick.moneymanagement.entity.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProfileRepository extends JpaRepository<ProfileEntity, Long> {

    Optional<ProfileEntity> findByEmail(String email);

    Optional<ProfileEntity> findByActivationToken(String activationToken);

    boolean existsByRole(UserRole role);

    List<ProfileEntity> findByRole(UserRole role);
}
