package com.noki.noban.api.controller;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.noki.noban.api.controller.docs.AuthControllerDocs;
import com.noki.noban.api.dto.internal.AuthResult;
import com.noki.noban.api.dto.request.LoginRequest;
import com.noki.noban.api.dto.request.RegisterRequest;
import com.noki.noban.api.dto.request.ForgotPasswordRequest;
import com.noki.noban.api.dto.request.ResetPasswordRequest;
import com.noki.noban.api.dto.response.JwtResponse;
import com.noki.noban.api.services.AuthService;
import jakarta.validation.Valid;
import org.springframework.transaction.annotation.Transactional;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Map;

import com.noki.noban.api.security.jwt.JwtService;
import com.noki.noban.api.security.jwt.TokenType;
import com.noki.noban.api.repository.OAuthLoginCodeRepository;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/auth")
public class AuthController implements AuthControllerDocs {
    
    private final AuthService authService;
    private final Long refreshExpirationTime;
    private final Boolean secure;
    private final JwtService jwtService;
    private final OAuthLoginCodeRepository oauthLoginCodeRepository;

    public AuthController(AuthService authService,
            @Value("${jwt.refresh-expiration-time}")Long refreshExpirationTime,
            @Value("${jwt.secure}")Boolean secure,
            JwtService jwtService, OAuthLoginCodeRepository oauthLoginCodeRepository
    ) {
        this.authService = authService;
        this.refreshExpirationTime = refreshExpirationTime;
        this.secure = secure;
        this.jwtService = jwtService;
        this.oauthLoginCodeRepository = oauthLoginCodeRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<JwtResponse> register(RegisterRequest request) {
        AuthResult result = authService.register(request);
        
        ResponseCookie cookie = generateRefreshCookie(result.refreshToken());

        return ResponseEntity
            .ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(new JwtResponse(result.accessToken(), result.expiresIn(), result.name()));
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(LoginRequest request) {
        AuthResult result = authService.login(request);

        ResponseCookie cookie = generateRefreshCookie(result.refreshToken());
        
        return ResponseEntity
            .ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(new JwtResponse(result.accessToken(), result.expiresIn(), result.name()));
    }

    @GetMapping("/refresh")
    public ResponseEntity<JwtResponse> refreshToken(@CookieValue(name = "refreshToken", required = true) String token) {
        AuthResult result = authService.refreshToken(token);

        ResponseCookie cookie = generateRefreshCookie(result.refreshToken());

        return ResponseEntity
            .ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(new JwtResponse(result.accessToken(), result.expiresIn(), result.name()));
    }

    @GetMapping("/logout")
    public ResponseEntity<?> logout(@CookieValue(name = "refreshToken", required = false) String token) {
        
        ResponseCookie cookie = ResponseCookie.from("refreshToken", "")
            .maxAge(0)
            .httpOnly(true)
            .secure(secure)
            .sameSite(secure ? "None" : "Lax")
            .path("/")
            .build();

        return ResponseEntity
            .noContent()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .build();
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Void> forgotPassword(@RequestBody @Valid ForgotPasswordRequest request) {
        authService.requestPasswordReset(request.email());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/oauth/exchange")
    @Transactional
    public ResponseEntity<JwtResponse> exchangeOAuthCode(@RequestBody Map<String, String> body) throws Exception {
        String code = body.get("code");
        if (code == null || code.isBlank()) return ResponseEntity.badRequest().build();
        String hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(code.getBytes(StandardCharsets.UTF_8)));
        var loginCode = oauthLoginCodeRepository.findValidForUpdate(hash, LocalDateTime.now()).orElse(null);
        if (loginCode == null) return ResponseEntity.status(401).build();
        var user = loginCode.getUser();
        oauthLoginCodeRepository.delete(loginCode);
        var result = new AuthResult(jwtService.generateToken(user.getEmail(), TokenType.ACCESS),
                jwtService.generateToken(user.getEmail(), TokenType.REFRESH), jwtService.getAccessExpiresIn(), user.getName());
        ResponseCookie cookie = generateRefreshCookie(result.refreshToken());
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new JwtResponse(result.accessToken(), result.expiresIn(), result.name()));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(@RequestBody @Valid ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.noContent().build();
    }

    private ResponseCookie generateRefreshCookie(String refreshToken){  
        return ResponseCookie.from("refreshToken", refreshToken)
            .maxAge(Duration.ofDays(0).plusMillis(refreshExpirationTime))
            .httpOnly(true)
            .secure(secure)
            .sameSite(secure ? "None" : "Lax")
            .path("/")
            .build();
    }
    
}
