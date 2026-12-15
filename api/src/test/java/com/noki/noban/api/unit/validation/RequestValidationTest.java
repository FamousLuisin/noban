package com.noki.noban.api.unit.validation;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.noki.noban.api.dto.request.InviteRequest;
import com.noki.noban.api.dto.request.ProjectRequest;
import com.noki.noban.api.dto.request.StageOrderRequest;
import com.noki.noban.api.dto.request.StageRequest;
import com.noki.noban.api.dto.request.TaskChangeAssignedToRequest;
import com.noki.noban.api.dto.request.TaskChangePriorityRequest;
import com.noki.noban.api.dto.request.TaskChangeStageRequest;
import com.noki.noban.api.dto.request.TaskRequest;
import com.noki.noban.api.dto.request.TaskUpdateRequest;
import com.noki.noban.api.dto.request.UserChangeEmailRequest;
import com.noki.noban.api.dto.request.UserChangeNameRequest;
import com.noki.noban.api.dto.request.UserChangePasswordRequest;
import com.noki.noban.api.models.ContributorsModel;
import com.noki.noban.api.models.TaskModel;

import jakarta.validation.Validation;
import jakarta.validation.Validator;

class RequestValidationTest {
    private Validator validator;

    @BeforeEach void setUp() { validator = Validation.buildDefaultValidatorFactory().getValidator(); }

    @Test void projectAndStageRequestsValidateRequiredFieldsAndLength() {
        assertTrue(validator.validate(new ProjectRequest("Project", "Description")).isEmpty());
        assertFalse(validator.validate(new ProjectRequest(" ", " ")).isEmpty());
        assertTrue(validator.validate(new StageRequest("Review")).isEmpty());
        assertFalse(validator.validate(new StageRequest("x")).isEmpty());
        assertFalse(validator.validate(new StageOrderRequest(List.of())).isEmpty());
    }

    @Test void taskRequestsValidateRequiredFieldsAndRanges() {
        assertTrue(validator.validate(new TaskRequest("Task", "Details", TaskModel.Priority.HIGH, "user@example.com", 1)).isEmpty());
        assertFalse(validator.validate(new TaskRequest("", "", null, "", null)).isEmpty());
        assertTrue(validator.validate(new TaskUpdateRequest("Task", "Details")).isEmpty());
        assertFalse(validator.validate(new TaskUpdateRequest("", "")).isEmpty());
        assertTrue(validator.validate(new TaskChangeStageRequest(1)).isEmpty());
        assertFalse(validator.validate(new TaskChangeStageRequest(0)).isEmpty());
        assertTrue(validator.validate(new TaskChangePriorityRequest(TaskModel.Priority.LOW)).isEmpty());
        assertFalse(validator.validate(new TaskChangePriorityRequest(null)).isEmpty());
        assertTrue(validator.validate(new TaskChangeAssignedToRequest("user@example.com")).isEmpty());
        assertFalse(validator.validate(new TaskChangeAssignedToRequest("invalid-email")).isEmpty());
    }

    @Test void inviteAndAccountRequestsValidateRequiredFields() {
        assertTrue(validator.validate(new InviteRequest("Hello", ContributorsModel.RoleType.COMMON, "user@example.com")).isEmpty());
        assertFalse(validator.validate(new InviteRequest(null, null, "invalid-email")).isEmpty());
        assertTrue(validator.validate(new UserChangeEmailRequest("user@example.com")).isEmpty());
        assertFalse(validator.validate(new UserChangeEmailRequest(" ")).isEmpty());
        assertTrue(validator.validate(new UserChangeNameRequest("New Name")).isEmpty());
        assertFalse(validator.validate(new UserChangeNameRequest(" ")).isEmpty());
        assertTrue(validator.validate(new UserChangePasswordRequest("old", "new")).isEmpty());
        assertFalse(validator.validate(new UserChangePasswordRequest(" ", " ")).isEmpty());
    }
}
