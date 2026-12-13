package com.noki.noban.api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.noki.noban.api.controller.docs.StageControllerDocs;
import com.noki.noban.api.dto.request.StageOrderRequest;
import com.noki.noban.api.dto.request.StageRequest;
import com.noki.noban.api.security.user.CustomUserDetails;
import com.noki.noban.api.services.StageService;


@RestController 
@RequestMapping("/api/projects/{projectId}/stages")
public class StageController implements StageControllerDocs {
    
    private final StageService stageService;

    public StageController(StageService stageService) {
        this.stageService = stageService;
    }

    @PostMapping
    public ResponseEntity<Void> createStage(StageRequest stageRequest,
                                            String projectId) {
        CustomUserDetails user = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        stageService.createStage(stageRequest, projectId, user.getUser());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PatchMapping(path = "/order")
    public ResponseEntity<Void> changeOrderStages(
        StageOrderRequest stageOrderRequest,
        String projectId
    ) {
        CustomUserDetails user = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        stageService.changeOrderStages(stageOrderRequest, projectId, user.getUser());
        return ResponseEntity.ok().build();
    }

    @PutMapping(path = "/{stageId}")
    public ResponseEntity<Void> updateStage(
        String projectId,
        Integer stageId,
        StageRequest stageRequest
    ) {
        CustomUserDetails user = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        stageService.updateStage(projectId, stageId, stageRequest, user.getUser());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping(path = "/{stageId}")
    public ResponseEntity<Void> deleteStage(
        String projectId,
        Integer stageId
    ) {
        CustomUserDetails user = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        stageService.deleteStage(projectId, stageId, user.getUser());
        return ResponseEntity.noContent().build();
    }
}
