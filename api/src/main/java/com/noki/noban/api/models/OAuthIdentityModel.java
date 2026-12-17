package com.noki.noban.api.models;

import java.time.LocalDateTime;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "tb_oauth_identities", uniqueConstraints = {
        @UniqueConstraint(name = "uq_oauth_provider_subject", columnNames = { "provider", "provider_subject" }),
        @UniqueConstraint(name = "uq_oauth_user_provider", columnNames = { "user_id", "provider" })
})
public class OAuthIdentityModel {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserModel user;

    private String provider;

    @Column(name = "provider_subject")
    private String providerSubject;

    @CreationTimestamp
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    protected OAuthIdentityModel() {}

    public OAuthIdentityModel(UserModel user, String provider, String providerSubject) {
        this.user = user;
        this.provider = provider;
        this.providerSubject = providerSubject;
    }

    public UUID getId() { return id; }
    public UserModel getUser() { return user; }
    public String getProvider() { return provider; }
    public String getProviderSubject() { return providerSubject; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
