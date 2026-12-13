package com.noki.noban.api.controller.docs;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

import com.noki.noban.api.dto.request.StageOrderRequest;
import com.noki.noban.api.dto.request.StageRequest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@Tag(name = "Etapas", description = "Endpoints relacionados a etapas de projetos")
public interface StageControllerDocs {

    @Operation(
        summary = "Criar etapa",
        description = "Cria uma nova etapa para um projeto específico")
    ResponseEntity<Void> createStage(@RequestBody @Valid StageRequest stageRequest, @PathVariable("projectId") String projectId);

    @Operation(
        summary = "Reordenar etapas",
        description = "Reordena as etapas de um projeto específico")
    ResponseEntity<Void> changeOrderStages(@RequestBody @Valid StageOrderRequest stageOrderRequest, @PathVariable("projectId") String projectId);

    @Operation(
        summary = "Atualizar etapa",
        description = "Atualiza as informações de uma etapa específica de um projeto")
    ResponseEntity<Void> updateStage(@PathVariable("projectId") String projectId, @PathVariable("stageId") Integer stageId, @RequestBody @Valid StageRequest stageRequest);

    @Operation(
        summary = "Excluir etapa",
        description = "Exclui uma etapa específica de um projeto")
    ResponseEntity<Void> deleteStage(@PathVariable("projectId") String projectId, @PathVariable("stageId") Integer stageId);
}
