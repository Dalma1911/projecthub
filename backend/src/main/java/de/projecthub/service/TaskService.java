package de.projecthub.service;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Project;
import de.projecthub.domain.Task;
import de.projecthub.domain.TaskStatus;
import de.projecthub.repository.AppUserRepository;
import de.projecthub.repository.TaskRepository;
import de.projecthub.security.CurrentUser;
import de.projecthub.web.dto.DtoMapper;
import de.projecthub.web.dto.TaskRequest;
import de.projecthub.web.dto.TaskResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

/**
 * Geschäftslogik für Aufgaben (US-04, US-05).
 * Wer ein Projekt sehen darf, darf auch dessen Aufgaben anlegen, bearbeiten und den Status ändern.
 */
@Service
@Transactional
public class TaskService {

    private final TaskRepository tasks;
    private final AppUserRepository users;
    private final ProjectService projectService;

    public TaskService(TaskRepository tasks, AppUserRepository users, ProjectService projectService) {
        this.tasks = tasks;
        this.users = users;
        this.projectService = projectService;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> list(Long projectId, CurrentUser user) {
        Project project = projectService.loadVisible(projectId, user);
        return tasks.findByProjectIdOrderByCreatedAtAscIdAsc(project.getId()).stream()
                .map(DtoMapper::toTask)
                .toList();
    }

    public TaskResponse create(Long projectId, TaskRequest request, CurrentUser user) {
        Project project = projectService.loadVisible(projectId, user);
        ProjectService.ensureActive(project);

        Task task = new Task(request.title().trim(), project, users.getReferenceById(user.id()));
        applyFields(task, project, request);
        if (request.status() != null) {
            task.setStatus(request.status());
        }
        return DtoMapper.toTask(tasks.save(task));
    }

    public TaskResponse update(Long taskId, TaskRequest request, CurrentUser user) {
        Task task = loadEditable(taskId, user);
        task.setTitle(request.title().trim());
        applyFields(task, task.getProject(), request);
        if (request.status() != null) {
            task.setStatus(request.status());
        }
        return DtoMapper.toTask(tasks.saveAndFlush(task));
    }

    public TaskResponse changeStatus(Long taskId, TaskStatus status, CurrentUser user) {
        Task task = loadEditable(taskId, user);
        task.setStatus(status);
        return DtoMapper.toTask(tasks.saveAndFlush(task));
    }

    /** Lädt eine Aufgabe des eigenen Mandanten und prüft Sichtbarkeit und Schreibschutz des Projekts. */
    private Task loadEditable(Long taskId, CurrentUser user) {
        Task task = tasks.findByIdAndTenantId(taskId, user.tenantId())
                .orElseThrow(() -> new NotFoundException("Aufgabe nicht gefunden."));
        if (!AccessPolicy.canView(task.getProject(), user)) {
            throw new ForbiddenException("Kein Zugriff auf diese Aufgabe.");
        }
        ProjectService.ensureActive(task.getProject());
        return task;
    }

    /** Übernimmt die Felder. Die zuständige Person muss Mitglied des Projekts sein. */
    private void applyFields(Task task, Project project, TaskRequest request) {
        task.setDescription(request.description() == null || request.description().isBlank()
                ? null : request.description().trim());
        task.setDueDate(request.dueDate());

        if (request.assigneeId() == null) {
            task.setAssignee(null);
            return;
        }
        AppUser assignee = project.getMembers().stream()
                .filter(m -> Objects.equals(m.getId(), request.assigneeId()))
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("assigneeId",
                        "Die zuständige Person muss Mitglied des Projekts sein."));
        task.setAssignee(assignee);
    }
}
