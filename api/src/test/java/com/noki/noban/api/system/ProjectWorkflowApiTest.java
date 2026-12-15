package com.noki.noban.api.system;

import static io.restassured.RestAssured.given;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import com.noki.noban.api.dto.request.RegisterRequest;
import com.noki.noban.api.dto.response.JwtResponse;
import com.noki.noban.api.dto.response.ProjectResponseWithStages;
import com.noki.noban.api.dto.response.TaskResponse;
import com.noki.noban.api.dto.response.UserInvitesResponse;
import com.noki.noban.api.dto.response.ProjectUsersResponse;
import com.noki.noban.api.dto.request.ProjectRequest;
import com.noki.noban.api.dto.request.StageRequest;
import com.noki.noban.api.dto.request.TaskRequest;
import com.noki.noban.api.dto.request.TaskUpdateRequest;
import com.noki.noban.api.dto.request.InviteRequest;
import com.noki.noban.api.dto.request.TaskChangeStageRequest;
import com.noki.noban.api.dto.request.TaskChangePriorityRequest;
import com.noki.noban.api.dto.request.TaskChangeAssignedToRequest;
import com.noki.noban.api.dto.request.StageOrderRequest;
import com.noki.noban.api.models.TaskModel;
import com.noki.noban.api.repository.ContributorsRepository;
import com.noki.noban.api.repository.InviteRepository;
import com.noki.noban.api.repository.ProjectRepository;
import com.noki.noban.api.repository.StageRepository;
import com.noki.noban.api.repository.TaskRepository;
import com.noki.noban.api.repository.UserRepository;

class ProjectWorkflowApiTest extends SystemTestConfig {
    @Autowired UserRepository userRepository;
    @Autowired ProjectRepository projectRepository;
    @Autowired ContributorsRepository contributorsRepository;
    @Autowired InviteRepository inviteRepository;
    @Autowired TaskRepository taskRepository;
    @Autowired StageRepository stageRepository;

    @BeforeEach void clearDatabase() {
        inviteRepository.deleteAll(); taskRepository.deleteAll(); stageRepository.deleteAll();
        contributorsRepository.deleteAll(); projectRepository.deleteAll(); userRepository.deleteAll();
    }

    @Test void projectMemberStageAndTaskLifecycle() {
        String ownerToken = register("Owner", "owner@example.com");
        String memberToken = register("Member", "member@example.com");
        String guestToken = register("Guest", "guest@example.com");
        String projectsUrl = baseUrl() + "/api/projects";

        ProjectResponseWithStages created = given().header("Authorization", bearer(ownerToken)).contentType("application/json")
            .body(new ProjectRequest("System project", "Project for system testing"))
            .when().post(projectsUrl).then().statusCode(201).extract().as(ProjectResponseWithStages.class);
        assertEquals(3, created.stages().size());
        String projectId = created.id().toString();

        given().header("Authorization", bearer(ownerToken)).when().get(projectsUrl + "/my?size=10&page=0&direction=ASC")
            .then().statusCode(200).body("totalElements", org.hamcrest.Matchers.equalTo(1));
        given().header("Authorization", bearer(ownerToken)).when().get(projectsUrl + "/" + projectId)
            .then().statusCode(200).body("name", org.hamcrest.Matchers.equalTo("System project"));
        given().header("Authorization", bearer(ownerToken)).when().get(projectsUrl + "/" + projectId + "/users?size=10&page=0&direction=ASC")
            .then().statusCode(200).body("totalElements", org.hamcrest.Matchers.equalTo(1));

        given().header("Authorization", bearer(ownerToken)).contentType("application/json")
            .body(new InviteRequest("Join the project", com.noki.noban.api.models.ContributorsModel.RoleType.COMMON, "member@example.com"))
            .when().post(projectsUrl + "/" + projectId + "/invites").then().statusCode(201);
        given().header("Authorization", bearer(ownerToken)).when().get(projectsUrl + "/" + projectId + "/invites?size=10&page=0&direction=ASC")
            .then().statusCode(200).body("totalElements", org.hamcrest.Matchers.equalTo(1));
        UserInvitesResponse invites = given().header("Authorization", bearer(memberToken)).when()
            .get(baseUrl() + "/api/invites/my?size=10&page=0&direction=ASC").then().statusCode(200).extract().as(UserInvitesResponse.class);
        assertEquals(1, invites.totalElements());
        Integer inviteId = invites.invites().get(0).id();
        given().header("Authorization", bearer(memberToken)).when().post(baseUrl() + "/api/invites/accept/" + inviteId).then().statusCode(200);

        ProjectUsersResponse users = given().header("Authorization", bearer(ownerToken)).when()
            .get(projectsUrl + "/" + projectId + "/users?size=10&page=0&direction=ASC").then().statusCode(200).extract().as(ProjectUsersResponse.class);
        assertEquals(2, users.totalElements());

        given().header("Authorization", bearer(ownerToken)).contentType("application/json")
            .body(new InviteRequest("Not joining yet", com.noki.noban.api.models.ContributorsModel.RoleType.COMMON, "guest@example.com"))
            .when().post(projectsUrl + "/" + projectId + "/invites").then().statusCode(201);
        UserInvitesResponse guestInvites = given().header("Authorization", bearer(guestToken)).when()
            .get(baseUrl() + "/api/invites/my?size=10&page=0&direction=ASC").then().statusCode(200).extract().as(UserInvitesResponse.class);
        Integer guestInviteId = guestInvites.invites().get(0).id();
        given().header("Authorization", bearer(guestToken)).when().post(baseUrl() + "/api/invites/decline/" + guestInviteId).then().statusCode(200);
        given().header("Authorization", bearer(ownerToken)).when().delete(baseUrl() + "/api/invites/" + guestInviteId).then().statusCode(200);

        given().header("Authorization", bearer(ownerToken)).contentType("application/json").body(new StageRequest("Review"))
            .when().post(projectsUrl + "/" + projectId + "/stages").then().statusCode(201);
        ProjectResponseWithStages withNewStage = given().header("Authorization", bearer(ownerToken)).when().get(projectsUrl + "/" + projectId)
            .then().statusCode(200).extract().as(ProjectResponseWithStages.class);
        int reviewId = withNewStage.stages().stream().filter(stage -> stage.name().equals("Review")).findFirst().orElseThrow().id();
        given().header("Authorization", bearer(ownerToken)).contentType("application/json").body(new StageRequest("Peer Review"))
            .when().put(projectsUrl + "/" + projectId + "/stages/" + reviewId).then().statusCode(200);
        var reorderedIds = withNewStage.stages().stream().map(stage -> stage.id()).toList();
        java.util.ArrayList<Integer> reverse = new java.util.ArrayList<>(reorderedIds); java.util.Collections.reverse(reverse);
        given().header("Authorization", bearer(ownerToken)).contentType("application/json").body(new StageOrderRequest(reverse))
            .when().patch(projectsUrl + "/" + projectId + "/stages/order").then().statusCode(200);
        var afterReorder = given().header("Authorization", bearer(ownerToken)).when().get(projectsUrl + "/" + projectId)
            .then().statusCode(200).extract().as(ProjectResponseWithStages.class);
        assertEquals(reverse, afterReorder.stages().stream().sorted(java.util.Comparator.comparingInt(stage -> stage.position())).map(stage -> stage.id()).toList());

        TaskRequest taskRequest = new TaskRequest("System task", "Task details", TaskModel.Priority.MEDIUM, "member@example.com", reviewId);
        TaskResponse task = given().header("Authorization", bearer(ownerToken)).contentType("application/json").body(taskRequest)
            .when().post(projectsUrl + "/" + projectId + "/tasks").then().statusCode(200).extract().as(TaskResponse.class);
        assertNotNull(task.id());
        given().header("Authorization", bearer(memberToken)).contentType("application/json").body(new TaskChangeStageRequest(created.stages().get(0).id()))
            .when().patch(projectsUrl + "/" + projectId + "/tasks/" + task.id() + "/stage").then().statusCode(200);
        given().header("Authorization", bearer(ownerToken)).contentType("application/json").body(new TaskUpdateRequest("Updated task", "Updated details"))
            .when().put(projectsUrl + "/" + projectId + "/tasks/" + task.id()).then().statusCode(200).body("title", org.hamcrest.Matchers.equalTo("Updated task"));
        given().header("Authorization", bearer(ownerToken)).contentType("application/json").body(new TaskChangePriorityRequest(TaskModel.Priority.HIGH))
            .when().patch(projectsUrl + "/" + projectId + "/tasks/" + task.id() + "/priority").then().statusCode(204);
        given().header("Authorization", bearer(ownerToken)).contentType("application/json").body(new TaskChangeAssignedToRequest("owner@example.com"))
            .when().patch(projectsUrl + "/" + projectId + "/tasks/" + task.id() + "/assigned").then().statusCode(204);
        given().header("Authorization", bearer(ownerToken)).when().delete(projectsUrl + "/" + projectId + "/tasks/" + task.id()).then().statusCode(204);
        given().header("Authorization", bearer(ownerToken)).when().delete(projectsUrl + "/" + projectId + "/stages/" + reviewId).then().statusCode(204);

        given().header("Authorization", bearer(ownerToken)).contentType("application/json").body(new ProjectRequest("Renamed project", "Updated project description"))
            .when().put(projectsUrl + "/" + projectId).then().statusCode(200).body("name", org.hamcrest.Matchers.equalTo("Renamed project"));
        given().header("Authorization", bearer(ownerToken)).when().delete(projectsUrl + "/" + projectId).then().statusCode(204);
        given().header("Authorization", bearer(ownerToken)).when().get(projectsUrl + "/" + projectId).then().statusCode(404);
    }

    private String register(String name, String email) {
        return given().contentType("application/json").body(new RegisterRequest(name, email, "SenhaForte123!"))
            .when().post(baseUrl() + "/auth/register").then().statusCode(200).extract().as(JwtResponse.class).token();
    }

    private String bearer(String token) { return "Bearer " + token; }
}
