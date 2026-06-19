package in.robertpatrick.moneymanagement.repository;

import in.robertpatrick.moneymanagement.entity.CategoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<CategoryEntity, Long> {

    // --- Per-user queries (kept for backward compat and admin delete cascade) ---
    List<CategoryEntity> findByProfileId(Long profileId);

    Optional<CategoryEntity> findByIdAndProfileId(Long id, Long profileId);

    List<CategoryEntity> findByTypeAndProfileId(String type, Long profileId);

    Boolean existsByNameAndProfileId(String name, Long profileId);

    // --- Business-wide queries ---
    List<CategoryEntity> findByType(String type);

    boolean existsByName(String name);

    @Modifying
    @Transactional
    @Query("DELETE FROM CategoryEntity c WHERE c.profile.id = :profileId")
    void deleteByProfileId(@Param("profileId") Long profileId);
}
