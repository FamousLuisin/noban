package com.noki.noban.api.models;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "tb_oauth_login_codes")
public class OAuthLoginCodeModel {
    @Id
    @Column(name = "code_hash")
    private String codeHash;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserModel user;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    protected OAuthLoginCodeModel() {}

    public OAuthLoginCodeModel(String codeHash, UserModel user, LocalDateTime expiresAt) {
        this.codeHash = codeHash;
        this.user = user;
        this.expiresAt = expiresAt;
    }

    public UserModel getUser() { return user; }
}
