package com.noki.noban.api.system;

import static io.restassured.RestAssured.given;
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import com.noki.noban.api.dto.request.RegisterRequest;
import com.noki.noban.api.dto.response.JwtResponse;
import com.noki.noban.api.dto.response.UserResponse;
import com.noki.noban.api.repository.ContributorsRepository;
import com.noki.noban.api.repository.InviteRepository;
import com.noki.noban.api.repository.ProjectRepository;
import com.noki.noban.api.repository.StageRepository;
import com.noki.noban.api.repository.TaskRepository;
import com.noki.noban.api.repository.UserRepository;

class UserAccountApiTest extends SystemTestConfig {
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

    @Test void currentUserCanUpdateNameEmailAndPassword() {
        String token = given().contentType("application/json")
            .body(new RegisterRequest("Account User", "account@example.com", "SenhaForte123!"))
            .when().post(baseUrl() + "/auth/register").then().statusCode(200).extract().as(JwtResponse.class).token();
        String auth = "Bearer " + token;

        UserResponse current = given().header("Authorization", auth).when().get(baseUrl() + "/api/users/me")
            .then().statusCode(200).extract().as(UserResponse.class);
        assertEquals("Account User", current.name());
        assertEquals("account@example.com", current.email());

        given().header("Authorization", auth).contentType("application/json").body("{\"name\":\"Updated User\"}")
            .when().patch(baseUrl() + "/api/users/name").then().statusCode(200);
        given().header("Authorization", auth).contentType("application/json").body("{\"email\":\"updated@example.com\"}")
            .when().patch(baseUrl() + "/api/users/email").then().statusCode(200);
        String updatedEmailToken = given().contentType("application/json").body("{\"email\":\"updated@example.com\",\"password\":\"SenhaForte123!\"}")
            .when().post(baseUrl() + "/auth/login").then().statusCode(200).extract().as(JwtResponse.class).token();
        auth = "Bearer " + updatedEmailToken;
        given().header("Authorization", auth).contentType("application/json").body("{\"oldPassword\":\"SenhaForte123!\",\"newPassword\":\"OutraSenha123!\"}")
            .when().patch(baseUrl() + "/api/users/password").then().statusCode(200);

        UserResponse updated = given().header("Authorization", auth).when().get(baseUrl() + "/api/users/me")
            .then().statusCode(200).extract().as(UserResponse.class);
        assertEquals("Updated User", updated.name());
        assertEquals("updated@example.com", updated.email());
        given().contentType("application/json").body("{\"email\":\"updated@example.com\",\"password\":\"OutraSenha123!\"}")
            .when().post(baseUrl() + "/auth/login").then().statusCode(200);
    }
}
