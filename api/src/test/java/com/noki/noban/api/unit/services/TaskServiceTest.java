package com.noki.noban.api.unit.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.noki.noban.api.dto.request.TaskChangeAssignedToRequest;
import com.noki.noban.api.dto.request.TaskChangePriorityRequest;
import com.noki.noban.api.dto.request.TaskChangeStageRequest;
import com.noki.noban.api.dto.request.TaskRequest;
import com.noki.noban.api.dto.request.TaskUpdateRequest;
import com.noki.noban.api.dto.response.TaskResponse;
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
import com.noki.noban.api.services.TaskService;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {
    @Mock TaskRepository taskRepository;
    @Mock ProjectService projectService;
    @Mock ProjectRepository projectRepository;
    @Mock StageRepository stageRepository;
    @Mock ContributorsRepository contributorsRepository;
    @InjectMocks TaskService taskService;
    private UUID projectId;
    private UUID taskId;
    private ProjectModel project;
    private UserModel owner;
    private UserModel member;
    private StageModel stage;
    private TaskModel task;

    @BeforeEach void setUp() {
        projectId = UUID.randomUUID(); taskId = UUID.randomUUID();
        owner = new UserModel("Owner", "owner@example.com", "password", List.of());
        member = new UserModel("Member", "member@example.com", "password", List.of());
        project = new ProjectModel("Project", "Description", owner); project.setId(projectId);
        stage = new StageModel("Doing", 1, project); stage.setId(4);
        task = new TaskModel("Task", "Details", TaskModel.Priority.MEDIUM, owner, member, stage); task.setId(taskId);
    }

    @Test void createTaskUsesProjectMemberAndPersistsCreator() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(contributorsRepository.findUserByEmailAndProject("member@example.com", project)).thenReturn(Optional.of(member));
        when(stageRepository.findByIdAndProjectId(4, projectId)).thenReturn(Optional.of(stage));
        when(taskRepository.save(any(TaskModel.class))).thenAnswer(invocation -> {
            TaskModel saved = invocation.getArgument(0); saved.setId(taskId); return saved;
        });
        TaskResponse response = taskService.createTask(new TaskRequest("Task", "Details", TaskModel.Priority.HIGH, "member@example.com", 4), projectId.toString(), owner);
        assertEquals("owner@example.com", response.createdBy());
        assertEquals("member@example.com", response.assignedTo());
        ArgumentCaptor<TaskModel> captor = ArgumentCaptor.forClass(TaskModel.class);
        verify(taskRepository).save(captor.capture());
        assertEquals(owner, captor.getValue().getCreatedBy());
    }

    @Test void createTaskRejectsMemberOutsideProject() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(contributorsRepository.findUserByEmailAndProject("stranger@example.com", project)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> taskService.createTask(
            new TaskRequest("Task", "Details", TaskModel.Priority.HIGH, "stranger@example.com", 4), projectId.toString(), owner));
        verify(taskRepository, never()).save(any());
    }

    @Test void moveTaskAllowsAssignedUserAndChangesStage() {
        StageModel target = new StageModel("Done", 2, project); target.setId(5);
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(taskRepository.findById(taskId)).thenReturn(Optional.of(task));
        when(stageRepository.findByIdAndProjectId(5, projectId)).thenReturn(Optional.of(target));
        taskService.changeStage(new TaskChangeStageRequest(5), projectId.toString(), taskId.toString(), member);
        assertEquals(target, task.getStage());
        verify(taskRepository).save(task);
    }

    @Test void updateTaskReturnsUpdatedValuesAndNullCreatorSafely() {
        task.setCreatedBy(null);
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(taskRepository.findById(taskId)).thenReturn(Optional.of(task));
        TaskResponse response = taskService.updateTaks(projectId.toString(), taskId.toString(), owner, new TaskUpdateRequest("Updated", "Updated details"));
        assertEquals("Updated", response.title());
        assertNull(response.createdBy());
        verify(taskRepository).save(task);
    }

    @Test void updateTaskRejectsTaskFromDifferentProject() {
        ProjectModel anotherProject = new ProjectModel("Other", "Description", owner); anotherProject.setId(UUID.randomUUID());
        task.setStage(new StageModel("Other", 1, anotherProject));
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(taskRepository.findById(taskId)).thenReturn(Optional.of(task));
        assertThrows(ResourceNotFoundException.class, () -> taskService.updateTaks(projectId.toString(), taskId.toString(), owner, new TaskUpdateRequest("A title", "Details")));
        verify(taskRepository, never()).save(task);
    }

    @Test void assignmentAndPriorityChangesPersist() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(taskRepository.findById(taskId)).thenReturn(Optional.of(task));
        when(contributorsRepository.findUserByEmailAndProject("owner@example.com", project)).thenReturn(Optional.of(owner));
        taskService.changeAssignedTo(projectId.toString(), taskId.toString(), owner, new TaskChangeAssignedToRequest("owner@example.com"));
        assertEquals(owner, task.getAssignedTo());
        taskService.changePriority(projectId.toString(), taskId.toString(), owner, new TaskChangePriorityRequest(TaskModel.Priority.HIGH));
        assertEquals(TaskModel.Priority.HIGH, task.getPriority());
        verify(taskRepository, org.mockito.Mockito.times(2)).save(task);
    }

    @Test void deleteTaskRemovesTaskAfterPermissionCheck() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(taskRepository.findById(taskId)).thenReturn(Optional.of(task));
        taskService.deleteTask(projectId.toString(), taskId.toString(), owner);
        verify(taskRepository).delete(task);
    }
}
