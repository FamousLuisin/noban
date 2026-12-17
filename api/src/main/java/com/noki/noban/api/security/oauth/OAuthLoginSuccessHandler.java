package com.noki.noban.api.security.oauth;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.web.client.RestClient;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.noki.noban.api.models.RoleModel;
import com.noki.noban.api.models.UserModel;
import com.noki.noban.api.repository.RoleRepository;
import com.noki.noban.api.repository.UserRepository;
import com.noki.noban.api.repository.OAuthIdentityRepository;
import com.noki.noban.api.repository.OAuthLoginCodeRepository;
import com.noki.noban.api.models.OAuthIdentityModel;
import com.noki.noban.api.models.OAuthLoginCodeModel;
import com.noki.noban.api.kafka.producer.ProducerService;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class OAuthLoginSuccessHandler implements AuthenticationSuccessHandler {
    private final UserRepository users;
    private final RoleRepository roles;
    private final OAuthIdentityRepository identities;
    private final OAuthLoginCodeRepository loginCodes;
    private final OAuth2AuthorizedClientService authorizedClients;
    private final ProducerService producerService;
    private final String frontendUrl;
    private final SecureRandom random = new SecureRandom();

    public OAuthLoginSuccessHandler(UserRepository users, RoleRepository roles,
            OAuthIdentityRepository identities, OAuthLoginCodeRepository loginCodes,
            OAuth2AuthorizedClientService authorizedClients,
            ProducerService producerService,
            @Value("${app.frontend-url}") String frontendUrl) {
        this.users = users;
        this.roles = roles;
        this.identities = identities;
        this.loginCodes = loginCodes;
        this.authorizedClients = authorizedClients;
        this.producerService = producerService;
        this.frontendUrl = frontendUrl;
    }

    @Override
    @Transactional
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        OAuth2User principal = (OAuth2User) authentication.getPrincipal();
        String provider = ((OAuth2AuthenticationToken) authentication)
                .getAuthorizedClientRegistrationId().toLowerCase();
        Map<String, Object> attrs = principal.getAttributes();
        String email = (String) attrs.get("email");
        String subject = String.valueOf(attrs.get(provider.equals("google") ? "sub" : "id"));
        String name = (String) attrs.getOrDefault("name", attrs.getOrDefault("login", email));
        Object verified = attrs.get("email_verified");
        if (provider.equals("github")) {
            var client = authorizedClients.loadAuthorizedClient("github", authentication.getName());
            if (client != null) {
                try {
                    var emails = RestClient.create().get().uri("https://api.github.com/user/emails")
                            .headers(headers -> headers.setBearerAuth(client.getAccessToken().getTokenValue()))
                            .retrieve().body(List.class);
                    if (emails != null) {
                        for (Object item : emails) {
                            if (item instanceof Map<?, ?> entry && Boolean.TRUE.equals(entry.get("primary"))
                                    && Boolean.TRUE.equals(entry.get("verified"))) {
                                email = (String) entry.get("email");
                                break;
                            }
                        }
                    }
                } catch (RuntimeException ignored) {
                    response.sendError(400, "Failed to retrieve verified email address from GitHub");
                    return;
                }
            }
        }
        if (email == null || (provider.equals("google") && !Boolean.TRUE.equals(verified))) {
            response.sendError(400, "A verified email address is required from the provider");
            return;
        }

        UserModel user = identities.findByProviderAndProviderSubject(provider, subject)
                .map(OAuthIdentityModel::getUser).orElse(null);
        boolean created = false;
        if (user == null) {
            user = users.findByEmail(email).orElse(null);
            if (user == null) {
                user = users.save(new UserModel(name == null ? email : name, email, null,
                        List.of(roles.findByName(RoleModel.RoleType.ROLE_USER))));
                created = true;
            }
            try {
                identities.saveAndFlush(new OAuthIdentityModel(user, provider, subject));
            } catch (DataIntegrityViolationException ex) {
                response.sendError(409, "This account is already linked to another provider identity");
                return;
            }
        }
        if (created) {
            producerService.sendWelcomeEmail(user.getEmail(), user.getName());
        }

        byte[] bytes = new byte[32]; random.nextBytes(bytes);
        String code = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        String hash;
        try {
            hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(code.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
        loginCodes.save(new OAuthLoginCodeModel(hash, user, LocalDateTime.now().plusMinutes(2)));
        response.sendRedirect(frontendUrl + "/oauth/callback?code=" + URLEncoder.encode(code, StandardCharsets.UTF_8));
    }
}
