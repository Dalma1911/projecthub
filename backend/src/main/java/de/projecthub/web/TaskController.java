package de.projecthub.web;

import de.projecthub.security.CurrentUser;
import de.projecthub.service.TaskService;
import de.projecthub.web.dto.StatusRequest;
import de.projecthub.web.dto.TaskRequest;
import de.projecthub.web.dto.TaskResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

/**
 * REST-Schnittstelle für Aufgaben. Alle Rollen dürfen Aufgaben bearbeiten,
 * deshalb kein @PreAuthorize: Die Prüfung erfolgt am Projekt im TaskService.
 */
@RestController
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/api/projects/{projectId}/tasks")
    public List<TaskResponse> list(@PathVariable Long projectId, @AuthenticationPrincipal CurrentUser user) {
        return taskService.list(projectId, user);
    }

    @PostMapping("/api/projects/{projectId}/tasks")
    public ResponseEntity<TaskResponse> create(@PathVariable Long projectId,
                                               @Valid @RequestBody TaskRequest request,
                                               @AuthenticationPrincipal CurrentUser user) {
        TaskResponse created = taskService.create(projectId, request, user);
        return ResponseEntity.created(URI.create("/api/tasks/" + created.id())).body(created);
    }

    @PutMapping("/api/tasks/{id}")
    public TaskResponse update(@PathVariable Long id, @Valid @RequestBody TaskRequest request,
                               @AuthenticationPrincipal CurrentUser user) {
        return taskService.update(id, request, user);
    }

    /** PATCH, weil nur ein einzelnes Feld geändert wird. */
    @PatchMapping("/api/tasks/{id}/status")
    public TaskResponse changeStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request,
                                     @AuthenticationPrincipal CurrentUser user) {
        return taskService.changeStatus(id, request.status(), user);
    }
}
