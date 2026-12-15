package com.noki.noban.api.unit.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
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
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import com.noki.noban.api.dto.projection.ProjectMembership;
import com.noki.noban.api.dto.projection.UserSummaryProject;
import com.noki.noban.api.dto.request.ProjectRequest;
import com.noki.noban.api.exceptions.PermissionDeniedException;
import com.noki.noban.api.exceptions.ResourceNotFoundException;
import com.noki.noban.api.models.ProjectModel;
import com.noki.noban.api.models.StageModel;
import com.noki.noban.api.models.TaskModel;
import com.noki.noban.api.models.UserModel;
import com.noki.noban.api.repository.ContributorsRepository;
import com.noki.noban.api.repository.ProjectRepository;
import com.noki.noban.api.repository.StageRepository;
import com.noki.noban.api.repository.TaskRepository;
import com.noki.noban.api.services.ProjectService;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {
    @Mock ProjectRepository projectRepository;
    @Mock ContributorsRepository contributorsRepository;
    @Mock StageRepository stageRepository;
    @Mock TaskRepository taskRepository;
    @InjectMocks ProjectService projectService;
    private UUID projectId;
    private UserModel owner;
    private ProjectModel project;

    @BeforeEach void setUp() {
        projectId = UUID.randomUUID();
        owner = new UserModel("Owner", "owner@example.com", "password", List.of()); owner.setId(UUID.randomUUID());
        project = new ProjectModel("Project", "Description", owner); project.setId(projectId);
        project.setCreatedAt(LocalDateTime.now()); project.setUpdatedAt(LocalDateTime.now());
    }

    @Test void createProjectCreatesOwnerMembershipAndDefaultStages() {
        when(projectRepository.saveAndFlush(any(ProjectModel.class))).thenAnswer(call -> { ProjectModel saved = call.getArgument(0); saved.setId(projectId); return saved; });
        when(stageRepository.saveAll(any())).thenAnswer(call -> {
            List<StageModel> stages = call.getArgument(0);
            assertEquals(List.of(1, 2, 3), stages.stream().map(StageModel::getPosition).toList());
            return stages;
        });
        var response = projectService.createProject(new ProjectRequest("Project", "Description"), owner);
        assertEquals(projectId, response.id());
        assertEquals(3, response.stages().size());
        assertEquals(List.of("To Do", "In Progress", "Done"), response.stages().stream().map(stage -> stage.name()).toList());
        verify(contributorsRepository).save(any());
        verify(stageRepository).saveAll(any());
    }

    @Test void listMyProjectsReturnsPageMetadata() {
        ProjectMembership membership = new ProjectMembership(projectId, "Project", "Description", null, null, null,
            com.noki.noban.api.models.ContributorsModel.RoleType.OWNER, null);
        when(projectRepository.findProjectsByUser(owner, PageRequest.of(0, 10))).thenReturn(new PageImpl<>(List.of(membership), PageRequest.of(0, 10), 1));
        var response = projectService.listMyProjects(owner, PageRequest.of(0, 10));
        assertEquals(1, response.totalElements());
        assertEquals(membership, response.listProjects().get(0));
        assertEquals(owner.getEmail(), response.user().email());
    }

    @Test void getProjectWithStagesIncludesTaskWithMissingCreator() {
        StageModel stage = new StageModel("Doing", 1, project); stage.setId(1); project.setStages(new ArrayList<>(List.of(stage)));
        TaskModel task = new TaskModel("Task", "Description", TaskModel.Priority.MEDIUM, null, null, stage); task.setId(UUID.randomUUID());
        when(projectRepository.findByIdWithStages(projectId)).thenReturn(Optional.of(project));
        when(contributorsRepository.existsByProjectAndUser(project, owner)).thenReturn(true);
        when(taskRepository.findTaskByProject(project)).thenReturn(List.of(task));
        var response = projectService.getProjectWithStages(projectId.toString(), owner);
        assertEquals(1, response.stages().size());
        assertNull(response.stages().get(0).tasks().get(0).createdBy());
    }

    @Test void getProjectWithStagesRejectsNonContributor() {
        when(projectRepository.findByIdWithStages(projectId)).thenReturn(Optional.of(project));
        when(contributorsRepository.existsByProjectAndUser(project, owner)).thenReturn(false);
        assertThrows(PermissionDeniedException.class, () -> projectService.getProjectWithStages(projectId.toString(), owner));
        verify(taskRepository, never()).findTaskByProject(any());
    }

    @Test void listProjectUsersReturnsUsersAndPaging() {
        UserSummaryProject member = new UserSummaryProject(owner.getId(), owner.getName(), owner.getEmail(),
            com.noki.noban.api.models.ContributorsModel.RoleType.OWNER, LocalDateTime.now());
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(contributorsRepository.existsByProjectAndUser(project, owner)).thenReturn(true);
        when(projectRepository.findUsersByProject(project, PageRequest.of(0, 5))).thenReturn(new PageImpl<>(List.of(member), PageRequest.of(0, 5), 1));
        var response = projectService.listProjectUsers(projectId.toString(), PageRequest.of(0, 5), owner);
        assertEquals(1, response.totalElements());
        assertEquals(member, response.users().get(0));
        assertEquals(projectId, response.project().id());
    }

    @Test void updateProjectChangesNameAndDescription() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(contributorsRepository.existsByProjectAndUserAndRoleIn(any(), any(), any())).thenReturn(true);
        when(projectRepository.save(any(ProjectModel.class))).thenAnswer(call -> call.getArgument(0));
        var response = projectService.updateProject(projectId.toString(), new ProjectRequest("New Name", "New description"), owner);
        assertEquals("New Name", response.name());
        assertEquals("New description", project.getDescription());
    }

    @Test void updateProjectRejectsMissingProject() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> projectService.updateProject(projectId.toString(), new ProjectRequest("New Name", "New description"), owner));
    }

    @Test void deleteProjectRequiresOwnerRole() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(contributorsRepository.existsByProjectAndUserAndRoleIn(any(), any(), any())).thenReturn(true);
        projectService.deleteProject(projectId.toString(), owner);
        verify(projectRepository).delete(project);
    }
}
