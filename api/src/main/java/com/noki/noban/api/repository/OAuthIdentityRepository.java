package com.noki.noban.api.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.noki.noban.api.models.OAuthIdentityModel;

public interface OAuthIdentityRepository extends JpaRepository<OAuthIdentityModel, UUID> {
    Optional<OAuthIdentityModel> findByProviderAndProviderSubject(String provider, String providerSubject);
}
