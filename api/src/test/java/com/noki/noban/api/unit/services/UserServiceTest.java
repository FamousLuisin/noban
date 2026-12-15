package com.noki.noban.api.unit.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.noki.noban.api.dto.request.UserChangeEmailRequest;
import com.noki.noban.api.dto.request.UserChangeNameRequest;
import com.noki.noban.api.dto.request.UserChangePasswordRequest;
import com.noki.noban.api.models.UserModel;
import com.noki.noban.api.repository.UserRepository;
import com.noki.noban.api.services.UserService;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @InjectMocks UserService userService;
    private UserModel user;

    @BeforeEach void setUp() { user = new UserModel("Old", "old@example.com", "encoded-old", java.util.List.of()); }

    @Test void updateEmailChangesAndSavesUser() {
        userService.updateEmail(user, new UserChangeEmailRequest("new@example.com"));
        assertEquals("new@example.com", user.getEmail());
        verify(userRepository).save(user);
    }

    @Test void updateNameChangesAndSavesUser() {
        userService.updateName(user, new UserChangeNameRequest("New Name"));
        assertEquals("New Name", user.getName());
        verify(userRepository).save(user);
    }

    @Test void updatePasswordChecksOldPasswordEncodesAndSavesNewPassword() {
        when(passwordEncoder.matches("old", "encoded-old")).thenReturn(true);
        when(passwordEncoder.encode("new")).thenReturn("encoded-new");
        userService.updatePassword(user, new UserChangePasswordRequest("old", "new"));
        assertEquals("encoded-new", user.getPassword());
        verify(passwordEncoder).matches("old", "encoded-old");
        verify(passwordEncoder).encode("new");
        verify(userRepository).save(user);
    }

    @Test void updatePasswordRejectsWrongOldPassword() {
        when(passwordEncoder.matches("wrong", "encoded-old")).thenReturn(false);
        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
            () -> userService.updatePassword(user, new UserChangePasswordRequest("wrong", "new")));
        assertEquals("Old password is incorrect", error.getMessage());
        verify(passwordEncoder, never()).encode("new");
        verify(userRepository, never()).save(user);
    }
}
