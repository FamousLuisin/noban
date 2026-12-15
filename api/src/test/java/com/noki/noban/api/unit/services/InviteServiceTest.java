package com.noki.noban.api.unit.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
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
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import com.noki.noban.api.dto.request.InviteRequest;
import com.noki.noban.api.exceptions.ResourceNotFoundException;
import com.noki.noban.api.models.ContributorsId;
import com.noki.noban.api.models.ContributorsModel;
import com.noki.noban.api.models.InviteModel;
import com.noki.noban.api.models.ProjectModel;
import com.noki.noban.api.models.UserModel;
import com.noki.noban.api.repository.ContributorsRepository;
import com.noki.noban.api.repository.InviteRepository;
import com.noki.noban.api.repository.ProjectRepository;
import com.noki.noban.api.repository.UserRepository;
import com.noki.noban.api.services.InviteService;
import com.noki.noban.api.services.ProjectService;

@ExtendWith(MockitoExtension.class)
class InviteServiceTest {
    @Mock UserRepository userRepository;
    @Mock ProjectRepository projectRepository;
    @Mock InviteRepository inviteRepository;
    @Mock ProjectService projectService;
    @Mock ContributorsRepository contributorsRepository;
    @InjectMocks InviteService inviteService;
    private UUID projectId;
    private ProjectModel project;
    private UserModel sender;
    private UserModel receiver;
    private InviteModel invite;

    @BeforeEach void setUp() {
        projectId = UUID.randomUUID();
        sender = new UserModel("Sender", "sender@example.com", "password", List.of()); sender.setId(UUID.randomUUID());
        receiver = new UserModel("Receiver", "receiver@example.com", "password", List.of()); receiver.setId(UUID.randomUUID());
        project = new ProjectModel("Project", "Description", sender); project.setId(projectId);
        invite = new InviteModel("Join us", InviteModel.Status.PENDING, project, sender, receiver, ContributorsModel.RoleType.COMMON); invite.setId(9);
    }

    @Test void createInviteSavesPendingInviteForProjectMember() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(userRepository.findByEmail(receiver.getEmail())).thenReturn(Optional.of(receiver));
        when(contributorsRepository.findById(any(ContributorsId.class))).thenReturn(Optional.empty());
        inviteService.createInvite(new InviteRequest("Join us", ContributorsModel.RoleType.COMMON, receiver.getEmail()), projectId.toString(), sender);
        ArgumentCaptor<InviteModel> captor = ArgumentCaptor.forClass(InviteModel.class);
        verify(inviteRepository).save(captor.capture());
        assertEquals(InviteModel.Status.PENDING, captor.getValue().getStatus());
        assertEquals(receiver, captor.getValue().getReceiver());
    }

    @Test void createInviteRejectsExistingContributor() {
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(userRepository.findByEmail(receiver.getEmail())).thenReturn(Optional.of(receiver));
        when(contributorsRepository.findById(any(ContributorsId.class))).thenReturn(Optional.of(new ContributorsModel(receiver, project, ContributorsModel.RoleType.COMMON)));
        assertThrows(IllegalArgumentException.class, () -> inviteService.createInvite(new InviteRequest(null, ContributorsModel.RoleType.COMMON, receiver.getEmail()), projectId.toString(), sender));
        verify(inviteRepository, never()).save(any());
    }

    @Test void listProjectInvitesReturnsMappedInvite() {
        PageRequest pageRequest = PageRequest.of(0, 10);
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(inviteRepository.findByProject(project, pageRequest)).thenReturn(new PageImpl<>(List.of(invite), pageRequest, 1));
        var response = inviteService.listProjectInvites(projectId.toString(), sender, pageRequest);
        assertEquals(1, response.totalElements());
        assertEquals(receiver.getEmail(), response.invites().get(0).receiver());
        assertEquals("PENDING", response.invites().get(0).status());
    }

    @Test void listUserInvitesReturnsMappedInvite() {
        PageRequest pageRequest = PageRequest.of(0, 10);
        when(inviteRepository.findByReceiver(receiver, pageRequest)).thenReturn(new PageImpl<>(List.of(invite), pageRequest, 1));
        var response = inviteService.listUserInvites(receiver, pageRequest);
        assertEquals(1, response.totalElements());
        assertEquals("Project", response.invites().get(0).project());
    }

    @Test void acceptInviteMarksAcceptedAndAddsContributor() {
        when(inviteRepository.findById(9)).thenReturn(Optional.of(invite));
        inviteService.acceptInvite(9, receiver);
        assertEquals(InviteModel.Status.ACCEPTED, invite.getStatus());
        verify(inviteRepository).save(invite);
        verify(contributorsRepository).save(any(ContributorsModel.class));
    }

    @Test void acceptInviteRejectsDifferentReceiver() {
        when(inviteRepository.findById(9)).thenReturn(Optional.of(invite));
        assertThrows(IllegalArgumentException.class, () -> inviteService.acceptInvite(9, sender));
        verify(contributorsRepository, never()).save(any());
    }

    @Test void declineInviteMarksInviteDeclined() {
        when(inviteRepository.findById(9)).thenReturn(Optional.of(invite));
        inviteService.declineInvite(9, receiver);
        assertEquals(InviteModel.Status.DECLINED, invite.getStatus());
        verify(inviteRepository).save(invite);
    }

    @Test void declineInviteRejectsAlreadyProcessedInvite() {
        invite.setStatus(InviteModel.Status.ACCEPTED);
        when(inviteRepository.findById(9)).thenReturn(Optional.of(invite));
        assertThrows(IllegalArgumentException.class, () -> inviteService.declineInvite(9, receiver));
        verify(inviteRepository, never()).save(any());
    }

    @Test void acceptUnknownInviteReturnsNotFound() {
        when(inviteRepository.findById(10)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> inviteService.acceptInvite(10, receiver));
    }
}
