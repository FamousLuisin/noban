package com.noki.noban.api.services;

import java.util.List;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.noki.noban.api.dto.request.LoginRequest;
import com.noki.noban.api.dto.request.RegisterRequest;
import com.noki.noban.api.dto.request.ResetPasswordRequest;
import com.noki.noban.api.exceptions.ResourceNotFoundException;
import com.noki.noban.api.kafka.producer.ProducerService;
import com.noki.noban.api.dto.internal.AuthResult;
import com.noki.noban.api.models.RoleModel;
import com.noki.noban.api.models.UserModel;
import com.noki.noban.api.models.PasswordResetTokenModel;
import com.noki.noban.api.repository.RoleRepository;
import com.noki.noban.api.repository.UserRepository;
import com.noki.noban.api.repository.PasswordResetTokenRepository;
import com.noki.noban.api.security.jwt.JwtService;
import com.noki.noban.api.security.jwt.TokenType;
import com.noki.noban.api.security.user.CustomUserDetails;

import jakarta.transaction.Transactional;

@Service
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final ProducerService producerService;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final String frontendUrl;

    public AuthService(
            UserRepository userRepository, 
            RoleRepository roleRepository, 
            PasswordEncoder passwordEncoder, 
            JwtService jwtService, 
            AuthenticationManager authenticationManager,
            ProducerService producerService,
            PasswordResetTokenRepository passwordResetTokenRepository,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.producerService = producerService;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.frontendUrl = frontendUrl;
    }

    @Transactional
    public AuthResult register(RegisterRequest request) {
        RoleModel userRole = roleRepository.findByName(RoleModel.RoleType.ROLE_USER);

        UserModel newUser = new UserModel(
            request.name(),
            request.email(),
            passwordEncoder.encode(request.password()),
            List.of(userRole)
        );

        userRepository.save(newUser);

        UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
                request.email(),
                request.password()
        );

        Authentication authentication = authenticationManager.authenticate(authenticationToken);

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
		
        producerService.sendWelcomeEmail(userDetails.getUsername(), userDetails.getUser().getName());

        return new AuthResult(
            jwtService.generateToken(userDetails.getUsername(), TokenType.ACCESS),
            jwtService.generateToken(userDetails.getUsername(), TokenType.REFRESH),
            jwtService.getAccessExpiresIn(),
            userDetails.getUser().getName()
        );
    }

	public AuthResult login(LoginRequest request) {
		UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
				request.email(),
				request.password()			
        );

		Authentication authentication = authenticationManager.authenticate(authenticationToken);

		CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();  
			
		return new AuthResult(
            jwtService.generateToken(userDetails.getUsername(), TokenType.ACCESS),
            jwtService.generateToken(userDetails.getUsername(), TokenType.REFRESH),
            jwtService.getAccessExpiresIn(),
            userDetails.getUser().getName()
        );
	}

    public AuthResult refreshToken(String refreshToken){
        String email = jwtService.getSubject(refreshToken, TokenType.REFRESH);
        UserModel user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return new AuthResult(
            jwtService.generateToken(email, TokenType.ACCESS),
            jwtService.generateToken(email, TokenType.REFRESH),
            jwtService.getAccessExpiresIn(),
            user.getName()
        );
    }

    public void verifyToken(String token){
        jwtService.getClaims(token, TokenType.ACCESS);
    }

    @Transactional
    public void requestPasswordReset(String email) {
        userRepository.findByEmail(email).ifPresent(user -> {
            byte[] randomBytes = new byte[32];
            SECURE_RANDOM.nextBytes(randomBytes);
            String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
            String tokenHash = hashToken(rawToken);

            passwordResetTokenRepository.deleteByUserId(user.getId());
            passwordResetTokenRepository.save(new PasswordResetTokenModel(
                UUID.randomUUID(), user.getId(), tokenHash, LocalDateTime.now().plusMinutes(30)));

            String resetUrl = frontendUrl.replaceAll("/$", "") + "/reset-password?token=" + rawToken;
            producerService.sendPasswordResetEmail(user.getEmail(), resetUrl);
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetTokenModel resetToken = passwordResetTokenRepository
            .findByTokenHashAndUsedAtIsNullAndExpiresAtAfter(hashToken(request.token()), LocalDateTime.now())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Invalid or expired password reset token"));

        UserModel user = userRepository.findById(resetToken.getUserId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Invalid or expired password reset token"));

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        resetToken.setUsedAt(LocalDateTime.now());
        passwordResetTokenRepository.save(resetToken);
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }
}
