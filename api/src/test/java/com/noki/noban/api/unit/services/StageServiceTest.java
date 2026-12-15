package com.noki.noban.api.unit.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.noki.noban.api.dto.request.StageOrderRequest;
import com.noki.noban.api.dto.request.StageRequest;
import com.noki.noban.api.exceptions.ResourceNotFoundException;
import com.noki.noban.api.models.ProjectModel;
import com.noki.noban.api.models.StageModel;
import com.noki.noban.api.models.UserModel;
import com.noki.noban.api.repository.ProjectRepository;
import com.noki.noban.api.repository.StageRepository;
import com.noki.noban.api.services.ProjectService;
import com.noki.noban.api.services.StageService;

@ExtendWith(MockitoExtension.class)
class StageServiceTest {
    @Mock ProjectRepository projectRepository;
    @Mock StageRepository stageRepository;
    @Mock ProjectService projectService;
    @InjectMocks StageService stageService;
    private UUID projectId;
    private ProjectModel project;
    private UserModel user;

    @BeforeEach void setUp() {
        projectId = UUID.randomUUID();
        project = new ProjectModel("Project", "Description", null);
        project.setId(projectId);
        user = new UserModel("User", "user@example.com", "password", List.of());
    }

    @Test void createStageAppendsAfterLastPosition() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(stageRepository.findFirstByProjectIdOrderByPositionDesc(projectId)).thenReturn(Optional.of(new StageModel("Last", 4, project)));
        stageService.createStage(new StageRequest("Review"), projectId.toString(), user);
        verify(stageRepository).save(any(StageModel.class));
        org.mockito.ArgumentCaptor<StageModel> captor = org.mockito.ArgumentCaptor.forClass(StageModel.class);
        verify(stageRepository).save(captor.capture());
        assertEquals("Review", captor.getValue().getName());
        assertEquals(5, captor.getValue().getPosition());
    }

    @Test void createFirstStageStartsAtPositionOne() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(stageRepository.findFirstByProjectIdOrderByPositionDesc(projectId)).thenReturn(Optional.empty());
        stageService.createStage(new StageRequest("Review"), projectId.toString(), user);
        org.mockito.ArgumentCaptor<StageModel> captor = org.mockito.ArgumentCaptor.forClass(StageModel.class);
        verify(stageRepository).save(captor.capture());
        assertEquals(1, captor.getValue().getPosition());
    }

    @Test void createStageFailsForUnknownProject() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> stageService.createStage(new StageRequest("Review"), projectId.toString(), user));
        verify(stageRepository, never()).save(any());
    }

    @Test void reorderStagesUpdatesPositions() {
        StageModel first = new StageModel("One", 1, project); first.setId(1);
        StageModel second = new StageModel("Two", 2, project); second.setId(2);
        project.setStages(new ArrayList<>(List.of(first, second)));
        when(projectRepository.findByIdWithStages(projectId)).thenReturn(Optional.of(project));
        stageService.changeOrderStages(new StageOrderRequest(List.of(2, 1)), projectId.toString(), user);
        assertEquals(2, first.getPosition());
        assertEquals(1, second.getPosition());
    }

    @Test void reorderStagesRejectsDuplicateIds() {
        project.setStages(new ArrayList<>(List.of(new StageModel("One", 1, project), new StageModel("Two", 2, project))));
        when(projectRepository.findByIdWithStages(projectId)).thenReturn(Optional.of(project));
        assertThrows(IllegalArgumentException.class, () -> stageService.changeOrderStages(new StageOrderRequest(List.of(1, 1)), projectId.toString(), user));
    }

    @Test void updateStageRejectsStageFromAnotherProject() {
        ProjectModel otherProject = new ProjectModel("Other", "Description", user); otherProject.setId(UUID.randomUUID());
        StageModel stage = new StageModel("Other", 1, otherProject);
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(stageRepository.findById(3)).thenReturn(Optional.of(stage));
        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
            () -> stageService.updateStage(projectId.toString(), 3, new StageRequest("New Name"), user));
        assertEquals("Stage does not belong to the specified project.", error.getMessage());
        verify(stageRepository, never()).save(any());
    }

    @Test void deleteStageRemovesStageFromProject() {
        StageModel stage = new StageModel("One", 1, project);
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(stageRepository.findById(1)).thenReturn(Optional.of(stage));
        stageService.deleteStage(projectId.toString(), 1, user);
        verify(stageRepository).delete(stage);
    }
}
