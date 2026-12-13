package com.noki.noban.api.controller.docs;

import org.springframework.data.domain.Sort.Direction;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.noki.noban.api.dto.response.UserInvitesResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@Tag(name = "Convites", description = "Endpoints relacionados a convites de projetos")
public interface InviteControllerDocs {

    @Operation(
        summary = "Listar meus convites",
        description = "Retorna uma lista paginada de convites recebidos pelo usuário autenticado. O tamanho da página deve ser entre 1 e 100, e a página deve ser maior ou igual a 0.")
    ResponseEntity<UserInvitesResponse> getMyInvites(
        @RequestParam(name = "size", defaultValue = "10") @Min(value = 1, message = "Size must be greater than 0") @Max(value = 100, message = "Size must be less than or equal to 100") Integer size,
        @RequestParam(name = "page", defaultValue = "0") @Min(value = 0, message = "Page must be greater than or equal to 0") Integer page,
        @RequestParam(name = "direction", defaultValue = "ASC") Direction direction);

    @Operation(
        summary = "Aceitar convite",
        description = "Aceita um convite recebido pelo usuário autenticado.")
    ResponseEntity<Void> acceptInvite(@PathVariable Integer inviteId);

    @Operation(
        summary = "Recusar convite",
        description = "Recusa um convite recebido pelo usuário autenticado.")
    ResponseEntity<Void> declineInvite(@PathVariable Integer inviteId);

    @Operation(
        summary = "Excluir convite",
        description = "Exclui um convite recebido pelo usuário autenticado.")
    ResponseEntity<Void> deleteInvite(@PathVariable Integer inviteId);
}
