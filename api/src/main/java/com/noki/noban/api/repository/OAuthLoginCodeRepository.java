package com.noki.noban.api.repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.noki.noban.api.models.OAuthLoginCodeModel;
import jakarta.persistence.LockModeType;

public interface OAuthLoginCodeRepository extends JpaRepository<OAuthLoginCodeModel, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM OAuthLoginCodeModel c JOIN FETCH c.user WHERE c.codeHash = :codeHash AND c.expiresAt > :now")
    Optional<OAuthLoginCodeModel> findValidForUpdate(@Param("codeHash") String codeHash, @Param("now") LocalDateTime now);
}
