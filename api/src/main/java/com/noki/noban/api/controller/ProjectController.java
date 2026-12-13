package com.noki.noban.api.controller;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.noki.noban.api.controller.docs.ProjectControllerDocs;
import com.noki.noban.api.dto.request.InviteRequest;
import com.noki.noban.api.dto.request.ProjectRequest;
import com.noki.noban.api.dto.response.UserProjectsResponse;
import com.noki.noban.api.dto.response.ProjectInvitesResponse;
import com.noki.noban.api.dto.response.ProjectResponse;
import com.noki.noban.api.dto.response.ProjectResponseWithStages;
import com.noki.noban.api.dto.response.ProjectUsersResponse;
import com.noki.noban.api.security.user.CustomUserDetails;
import com.noki.noban.api.services.InviteService;
import com.noki.noban.api.services.ProjectService;


import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/api/projects")
public class ProjectController implements ProjectControllerDocs {

    private final ProjectService projectService;
    private final InviteService inviteService;

    public ProjectController(ProjectService projectService, InviteService inviteService) {
        this.projectService = projectService;
        this.inviteService = inviteService;
    }
    
    @PostMapping
    public ResponseEntity<ProjectResponseWithStages> createProject(ProjectRequest request){

        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        ProjectResponseWithStages response = projectService.createProject(request, userDetails.getUser());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my")
    public ResponseEntity<UserProjectsResponse> listMyProjects(
        Integer size, 

        Integer page,

        Direction direction
    ) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Sort sort = Sort.by(direction, "name");
        PageRequest pageRequest = PageRequest.of(page, size, sort);

        return ResponseEntity.status(HttpStatus.OK).body(projectService.listMyProjects(userDetails.getUser(), pageRequest));
    }
    
    @GetMapping(path = "/{id}/users")
    public ResponseEntity<ProjectUsersResponse> listProjectUsers(
        String id,

        Integer size, 

        Integer page,

        Direction direction
    ){
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Sort sort = Sort.by(direction, "u.name");
        PageRequest pageRequest = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(projectService.listProjectUsers(id, pageRequest, userDetails.getUser()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponseWithStages> getProject(
        String id
    ) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        ProjectResponseWithStages response = projectService.getProjectWithStages(id, userDetails.getUser());

        return ResponseEntity.ok(response);
    }
    

    @PutMapping(path = "/{id}")
    public ResponseEntity<ProjectResponse> updateProject(
        String id,
        ProjectRequest request
    ){
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal(); 
        
        return ResponseEntity.ok(projectService.updateProject(id, request, userDetails.getUser()));
    }

    @DeleteMapping (path = "/{id}")
    public ResponseEntity<Void> deleteProject(
        String id
    ){
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        projectService.deleteProject(id, userDetails.getUser());

        return ResponseEntity.noContent().build();
    }

    @PostMapping(path = "/{id}/invites")
    public ResponseEntity<Void> createInvite(InviteRequest inviteRequest,
                                          String projectId) {
        CustomUserDetails sender = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        inviteService.createInvite(inviteRequest, projectId, sender.getUser());

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping(path = "/{id}/invites")
    public ResponseEntity<ProjectInvitesResponse> listProjectInvites(
        String projectId,

        Integer size, 

        Integer page,

        Direction direction
    ) {
        CustomUserDetails user = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Sort sort = Sort.by(direction, "i.status");
        PageRequest pageRequest = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(inviteService.listProjectInvites(projectId, user.getUser(), pageRequest));
    }
}
