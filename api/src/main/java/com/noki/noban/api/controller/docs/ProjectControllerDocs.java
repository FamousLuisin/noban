package com.noki.noban.api.controller.docs;

import org.springframework.data.domain.Sort.Direction;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import com.noki.noban.api.dto.request.InviteRequest;
import com.noki.noban.api.dto.request.ProjectRequest;
import com.noki.noban.api.dto.response.ProjectInvitesResponse;
import com.noki.noban.api.dto.response.ProjectResponse;
import com.noki.noban.api.dto.response.ProjectResponseWithStages;
import com.noki.noban.api.dto.response.ProjectUsersResponse;
import com.noki.noban.api.dto.response.UserProjectsResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@Tag(name = "Projetos", description = "Endpoints relacionados a projetos")
public interface ProjectControllerDocs {

    @Operation(
        summary = "Criar projeto",
        description = "Cria um novo projeto para o usuário autenticado e retorna os detalhes do projeto criado, incluindo seus estágios.")
    ResponseEntity<ProjectResponseWithStages> createProject(@RequestBody @Valid ProjectRequest request);

    @Operation(
        summary = "Listar meus projetos",
        description = "Retorna uma lista paginada de projetos criados pelo usuário autenticado. O tamanho da página deve ser entre 1 e 100, e a página deve ser maior ou igual a 0.")
    ResponseEntity<UserProjectsResponse> listMyProjects(@RequestParam(name = "size", defaultValue = "10") @Min(value = 1, message = "Size must be greater than 0") @Max(value = 100, message = "Size must be less than or equal to 100") Integer size, @RequestParam(name = "page", defaultValue = "0") @Min(value = 0, message = "Page must be greater than or equal to 0") Integer page, @RequestParam(name = "direction", defaultValue = "ASC") Direction direction);

    @Operation(
        summary = "Listar usuários de um projeto",
        description = "Retorna uma lista paginada de usuários associados a um projeto específico. O tamanho da página deve ser entre 1 e 100, e a página deve ser maior ou igual a 0.")
    ResponseEntity<ProjectUsersResponse> listProjectUsers(@PathVariable(name = "id") String id, @RequestParam(name = "size", defaultValue = "10") @Min(value = 1, message = "Size must be greater than 0") @Max(value = 100, message = "Size must be less than or equal to 100") Integer size, @RequestParam(name = "page", defaultValue = "0") @Min(value = 0, message = "Page must be greater than or equal to 0") Integer page, @RequestParam(name = "direction", defaultValue = "ASC") Direction direction);

    @Operation(
        summary = "Obter projeto",
        description = "Retorna os detalhes de um projeto específico, incluindo seus estágios.")
    ResponseEntity<ProjectResponseWithStages> getProject(@PathVariable(name = "id") String id);

    @Operation(
        summary = "Atualizar projeto",
        description = "Atualiza as informações de um projeto específico.")
    ResponseEntity<ProjectResponse> updateProject(@PathVariable(name = "id") String id, @RequestBody @Valid ProjectRequest request);

    @Operation(
        summary = "Excluir projeto",
        description = "Exclui um projeto específico.")
    ResponseEntity<Void> deleteProject(@PathVariable(name = "id") String id);

    @Operation(
        summary = "Convidar usuário para o projeto",
        description = "Envia um convite para um usuário específico para se juntar a um projeto.")
    ResponseEntity<Void> createInvite(@RequestBody @Valid InviteRequest inviteRequest, @PathVariable("id") String projectId);

    @Operation(
        summary = "Listar convites do projeto",
        description = "Retorna uma lista paginada de convites associados a um projeto específico. O tamanho da página deve ser entre 1 e 100, e a página deve ser maior ou igual a 0.")
    ResponseEntity<ProjectInvitesResponse> listProjectInvites(@PathVariable("id") String projectId, @RequestParam(name = "size", defaultValue = "10") @Min(value = 1, message = "Size must be greater than 0") @Max(value = 100, message = "Size must be less than or equal to 100") Integer size, @RequestParam(name = "page", defaultValue = "0") @Min(value = 0, message = "Page must be greater than or equal to 0") Integer page, @RequestParam(name = "direction", defaultValue = "ASC") Direction direction);
}
