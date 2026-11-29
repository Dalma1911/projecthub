package de.projecthub.web;

import de.projecthub.security.CurrentUser;
import de.projecthub.service.ProjectService;
import de.projecthub.web.dto.MembersRequest;
import de.projecthub.web.dto.ProjectDetail;
import de.projecthub.web.dto.ProjectRequest;
import de.projecthub.web.dto.ProjectSummary;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

/** REST-Schnittstelle für Projekte. Die objektbezogene Prüfung passiert im ProjectService. */
@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public List<ProjectSummary> list(@RequestParam(defaultValue = "false") boolean includeArchived,
                                     @AuthenticationPrincipal CurrentUser user) {
        return projectService.list(user, includeArchived);
    }

    @GetMapping("/{id}")
    public ProjectDetail get(@PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
        return projectService.get(id, user);
    }

    /** Ebene 2: Nur Admin und Projektleitung dürfen Projekte anlegen. */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PROJECT_LEAD')")
    public ResponseEntity<ProjectDetail> create(@Valid @RequestBody ProjectRequest request,
                                                @AuthenticationPrincipal CurrentUser user) {
        ProjectDetail created = projectService.create(request, user);
        return ResponseEntity.created(URI.create("/api/projects/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROJECT_LEAD')")
    public ProjectDetail update(@PathVariable Long id, @Valid @RequestBody ProjectRequest request,
                                @AuthenticationPrincipal CurrentUser user) {
        return projectService.update(id, request, user);
    }

    @PostMapping("/{id}/archive")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROJECT_LEAD')")
    public ProjectDetail archive(@PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
        return projectService.archive(id, user);
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROJECT_LEAD')")
    public ProjectDetail restore(@PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
        return projectService.restore(id, user);
    }

    @PutMapping("/{id}/members")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROJECT_LEAD')")
    public ProjectDetail setMembers(@PathVariable Long id, @Valid @RequestBody MembersRequest request,
                                    @AuthenticationPrincipal CurrentUser user) {
        return projectService.setMembers(id, request.userIds(), user);
    }
}
