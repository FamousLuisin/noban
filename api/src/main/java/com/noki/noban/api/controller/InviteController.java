package com.noki.noban.api.controller;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.noki.noban.api.controller.docs.InviteControllerDocs;
import com.noki.noban.api.dto.response.UserInvitesResponse;
import com.noki.noban.api.security.user.CustomUserDetails;
import com.noki.noban.api.services.InviteService;


import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;

@RestController 
@RequestMapping("/api/invites")
public class InviteController implements InviteControllerDocs {
    
    private final InviteService inviteService;

    public InviteController(InviteService inviteService) {
        this.inviteService = inviteService;
    }

    @GetMapping("/my")
    public ResponseEntity<UserInvitesResponse> getMyInvites(
        Integer size, 

        Integer page,

        Direction direction
    ) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Sort sort = Sort.by(direction, "i.status");
        PageRequest pageRequest = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(inviteService.listUserInvites(userDetails.getUser(), pageRequest));
    }

    @PostMapping("/accept/{inviteId}")
    public ResponseEntity<Void> acceptInvite(Integer inviteId) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        inviteService.acceptInvite(inviteId, userDetails.getUser());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/decline/{inviteId}")
    public ResponseEntity<Void> declineInvite(Integer inviteId) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        inviteService.declineInvite(inviteId, userDetails.getUser());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{inviteId}")
    public ResponseEntity<Void> deleteInvite(Integer inviteId) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        inviteService.deleteInvite(inviteId, userDetails.getUser());

        return ResponseEntity.ok().build();
    }
}
