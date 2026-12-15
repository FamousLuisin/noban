package com.noki.noban.api.mvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.noki.noban.api.controller.InviteController;
import com.noki.noban.api.controller.ProjectController;
import com.noki.noban.api.controller.StageController;
import com.noki.noban.api.controller.TaskController;
import com.noki.noban.api.controller.UserController;
import com.noki.noban.api.dto.response.ProjectResponseWithStages;
import com.noki.noban.api.dto.response.TaskResponse;
import com.noki.noban.api.dto.response.UserInvitesResponse;
import com.noki.noban.api.dto.response.UserResponse;
import com.noki.noban.api.models.UserModel;
import com.noki.noban.api.repository.UserRepository;
import com.noki.noban.api.security.jwt.JwtService;
import com.noki.noban.api.security.user.CustomUserDetails;
import com.noki.noban.api.services.InviteService;
import com.noki.noban.api.services.ProjectService;
import com.noki.noban.api.services.StageService;
import com.noki.noban.api.services.TaskService;
import com.noki.noban.api.services.UserService;

@AutoConfigureMockMvc(addFilters = false)
@WebMvcTest(controllers = {ProjectController.class, StageController.class, TaskController.class, InviteController.class, UserController.class})
class DomainControllersTest {
    @Autowired MockMvcTester mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockitoBean JwtService jwtService;
    @MockitoBean UserRepository userRepository;
    @MockitoBean ProjectService projectService;
    @MockitoBean InviteService inviteService;
    @MockitoBean StageService stageService;
    @MockitoBean TaskService taskService;
    @MockitoBean UserService userService;
    private UUID projectId;
    private UserModel user;

    @BeforeEach void authenticate() {
        projectId = UUID.randomUUID();
        user = new UserModel("MVC User", "mvc@example.com", "password", List.of()); user.setId(UUID.randomUUID());
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(new CustomUserDetails(user), null));
    }

    @Test void projectGetReturnsServiceResponse() throws Exception {
        when(projectService.getProjectWithStages(projectId.toString(), user)).thenReturn(
            new ProjectResponseWithStages(projectId, "Project", "Description", null, null,
                new UserResponse(user.getId(), user.getName(), user.getEmail()), List.of()));
        MvcTestResult result = mockMvc.get().uri("/api/projects/" + projectId).exchange();
        assertThat(result).hasStatus(HttpStatus.OK).bodyJson().extractingPath("name").isEqualTo("Project");
        verify(projectService).getProjectWithStages(projectId.toString(), user);
    }

    @Test void stageCreateReturnsCreated() throws Exception {
        MvcTestResult result = mockMvc.post().uri("/api/projects/" + projectId + "/stages")
            .contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Review\"}").exchange();
        assertThat(result).hasStatus(HttpStatus.CREATED);
        verify(stageService).createStage(any(), eq(projectId.toString()), eq(user));
    }

    @Test void taskCreateReturnsTaskResponse() throws Exception {
        UUID taskId = UUID.randomUUID();
        when(taskService.createTask(any(), eq(projectId.toString()), eq(user))).thenReturn(
            new TaskResponse(taskId, "Task", "Details", "HIGH", user.getEmail(), null));
        MvcTestResult result = mockMvc.post().uri("/api/projects/" + projectId + "/tasks")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"Task\",\"description\":\"Details\",\"priority\":\"HIGH\",\"emailAssignedTo\":\"mvc@example.com\",\"stage\":1}")
            .exchange();
        assertThat(result).hasStatus(HttpStatus.OK).bodyJson().extractingPath("id").isEqualTo(taskId.toString());
    }

    @Test void invitesListReturnsServiceResponse() {
        when(inviteService.listUserInvites(eq(user), any())).thenReturn(new UserInvitesResponse(List.of(), 0, 10, false, 0L, 0));
        MvcTestResult result = mockMvc.get().uri("/api/invites/my?size=10&page=0&direction=ASC").exchange();
        assertThat(result).hasStatus(HttpStatus.OK).bodyJson().extractingPath("totalElements").isEqualTo(0);
    }

    @Test void currentUserIsReturnedFromAuthenticatedPrincipal() {
        MvcTestResult result = mockMvc.get().uri("/api/users/me").exchange();
        assertThat(result).hasStatus(HttpStatus.OK).bodyJson().convertTo(UserResponse.class)
            .isEqualTo(new UserResponse(user.getId(), user.getName(), user.getEmail()));
    }
}
