package com.noki.noban.api.repository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.noki.noban.api.models.PasswordResetTokenModel;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetTokenModel, UUID> {
    Optional<PasswordResetTokenModel> findByTokenHashAndUsedAtIsNullAndExpiresAtAfter(
        String tokenHash, LocalDateTime now);

    void deleteByUserId(UUID userId);
}
