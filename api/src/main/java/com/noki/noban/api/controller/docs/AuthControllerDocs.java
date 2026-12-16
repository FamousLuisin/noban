package com.noki.noban.api.controller.docs;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestBody;

import com.noki.noban.api.dto.request.LoginRequest;
import com.noki.noban.api.dto.request.RegisterRequest;
import com.noki.noban.api.dto.request.ForgotPasswordRequest;
import com.noki.noban.api.dto.request.ResetPasswordRequest;
import com.noki.noban.api.dto.response.JwtResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@Tag(name = "Autenticação", description = "Endpoints relacionados à autenticação de usuários")
public interface AuthControllerDocs {

    @Operation(
        summary = "Registrar usuário", 
        description = "Cria uma conta e retorna um token de acesso. O refresh token é enviado em cookie HTTP-only.")
    ResponseEntity<JwtResponse> register(@RequestBody @Valid RegisterRequest request);

    @Operation(
        summary = "Autenticar usuário", 
        description = "Autentica as credenciais e retorna um token de acesso. O refresh token é enviado em cookie HTTP-only.")
    ResponseEntity<JwtResponse> login(@RequestBody @Valid LoginRequest request);

    @Operation(
        summary = "Atualizar tokens", 
        description = "Usa o cookie refreshToken para emitir novos tokens.")
    ResponseEntity<JwtResponse> refreshToken(@CookieValue(name = "refreshToken", required = true) String token);

    @Operation(
        summary = "Encerrar sessão", 
        description = "Remove o cookie refreshToken do cliente.")
    ResponseEntity<?> logout(@CookieValue(name = "refreshToken", required = true) String token);

    @Operation(summary = "Solicitar redefinição de senha",
        description = "Envia um link de redefinição quando o e-mail informado pertence a uma conta.")
    ResponseEntity<Void> forgotPassword(@RequestBody @Valid ForgotPasswordRequest request);

    @Operation(summary = "Redefinir senha", description = "Redefine a senha usando um token válido de uso único.")
    ResponseEntity<Void> resetPassword(@RequestBody @Valid ResetPasswordRequest request);
}
