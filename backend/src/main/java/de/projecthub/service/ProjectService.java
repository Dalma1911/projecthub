package de.projecthub.service;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Project;
import de.projecthub.domain.ProjectStatus;
import de.projecthub.domain.Role;
import de.projecthub.domain.TaskStatus;
import de.projecthub.domain.Tenant;
import de.projecthub.repository.AppUserRepository;
import de.projecthub.repository.ProjectRepository;
import de.projecthub.repository.StatusCount;
import de.projecthub.repository.TaskRepository;
import de.projecthub.repository.TenantRepository;
import de.projecthub.security.CurrentUser;
import de.projecthub.web.dto.DtoMapper;
import de.projecthub.web.dto.Progress;
import de.projecthub.web.dto.ProjectDetail;
import de.projecthub.web.dto.ProjectRequest;
import de.projecthub.web.dto.ProjectSummary;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/**
 * Geschäftslogik für Projekte (US-02, US-03, US-06, US-08).
 * Jede Methode prüft die Berechtigung am konkreten Objekt über die AccessPolicy.
 */
@Service
@Transactional
public class ProjectService {

    private final ProjectRepository projects;
    private final TaskRepository tasks;
    private final AppUserRepository users;
    private final TenantRepository tenants;

    public ProjectService(ProjectRepository projects, TaskRepository tasks,
                          AppUserRepository users, TenantRepository tenants) {
        this.projects = projects;
        this.tasks = tasks;
        this.users = users;
        this.tenants = tenants;
    }

    /** Sichtbare Projekte inklusive Fortschritt. Archivierte nur auf Wunsch. */
    @Transactional(readOnly = true)
    public List<ProjectSummary> list(CurrentUser user, boolean includeArchived) {
        Set<ProjectStatus> statuses = includeArchived
                ? EnumSet.allOf(ProjectStatus.class)
                : EnumSet.of(ProjectStatus.ACTIVE);

        List<Project> result = user.isAdmin()
                ? projects.findAllForTenant(user.tenantId(), statuses)
                : projects.findVisibleForUser(user.tenantId(), user.id(), statuses);

        Map<Long, Progress> progress = progressFor(result.stream().map(Project::getId).toList());
        return result.stream()
                .map(p -> DtoMapper.toSummary(p, progress.getOrDefault(p.getId(), Progress.of(0, 0))))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectDetail get(Long id, CurrentUser user) {
        return toDetail(loadVisible(id, user), user);
    }

    public ProjectDetail create(ProjectRequest request, CurrentUser user) {
        validateDates(request);
        AppUser lead = resolveLeadForCreate(request.leadId(), user);
        Tenant tenant = tenants.getReferenceById(user.tenantId());

        Project project = new Project(request.name().trim(), lead, tenant);
        applyFields(project, request);
        return toDetail(projects.save(project), user);
    }

    public ProjectDetail update(Long id, ProjectRequest request, CurrentUser user) {
        Project project = loadManageable(id, user);
        ensureActive(project);
        validateDates(request);

        if (request.leadId() != null && !Objects.equals(request.leadId(), project.getLead().getId())) {
            if (!user.isAdmin()) {
                throw new ForbiddenException("Nur die Administration kann die Projektleitung wechseln.");
            }
            AppUser newLead = loadPossibleLead(request.leadId(), user);
            project.setLead(newLead);
            project.getMembers().add(newLead);
        }
        project.setName(request.name().trim());
        applyFields(project, request);
        return toDetail(project, user);
    }

    public ProjectDetail archive(Long id, CurrentUser user) {
        Project project = loadManageable(id, user);
        project.setStatus(ProjectStatus.ARCHIVED);
        return toDetail(project, user);
    }

    public ProjectDetail restore(Long id, CurrentUser user) {
        Project project = loadManageable(id, user);
        project.setStatus(ProjectStatus.ACTIVE);
        return toDetail(project, user);
    }

    /**
     * Setzt die Mitglieder neu (US-03). Erlaubt sind nur aktive Benutzer des eigenen Mandanten.
     * Die Projektleitung bleibt immer Mitglied. Aufgaben von entfernten Mitgliedern verlieren
     * ihre Zuständigkeit, weil zuständige Personen Projektmitglieder sein müssen.
     */
    public ProjectDetail setMembers(Long id, List<Long> userIds, CurrentUser user) {
        Project project = loadManageable(id, user);
        ensureActive(project);

        Set<Long> ids = new LinkedHashSet<>(userIds);
        ids.removeIf(Objects::isNull);
        List<AppUser> found = users.findByIdInAndTenantId(ids, user.tenantId());
        if (found.size() != ids.size()) {
            throw new BusinessRuleException("userIds", "Mindestens ein Benutzer wurde nicht gefunden.");
        }
        if (found.stream().anyMatch(u -> !u.isActive())) {
            throw new BusinessRuleException("userIds", "Nur aktive Benutzer können zugeordnet werden.");
        }

        Set<AppUser> newMembers = new HashSet<>(found);
        newMembers.add(project.getLead());
        project.getMembers().clear();
        project.getMembers().addAll(newMembers);

        Set<Long> memberIds = new HashSet<>();
        newMembers.forEach(m -> memberIds.add(m.getId()));
        tasks.findByProjectIdOrderByCreatedAtAscIdAsc(project.getId()).stream()
                .filter(t -> t.getAssignee() != null && !memberIds.contains(t.getAssignee().getId()))
                .forEach(t -> t.setAssignee(null));

        return toDetail(project, user);
    }

    /** Lädt ein Projekt, das der Benutzer sehen darf. Fremder Mandant: 404, keine Berechtigung: 403. */
    @Transactional(readOnly = true)
    public Project loadVisible(Long id, CurrentUser user) {
        Project project = projects.findByIdAndTenantId(id, user.tenantId())
                .orElseThrow(() -> new NotFoundException("Projekt nicht gefunden."));
        if (!AccessPolicy.canView(project, user)) {
            throw new ForbiddenException("Kein Zugriff auf dieses Projekt.");
        }
        return project;
    }

    /** Archivierte Projekte sind schreibgeschützt (US-02). */
    public static void ensureActive(Project project) {
        if (project.isArchived()) {
            throw new BusinessRuleException("Das Projekt ist archiviert und kann nicht geändert werden.");
        }
    }

    private Project loadManageable(Long id, CurrentUser user) {
        Project project = loadVisible(id, user);
        if (!AccessPolicy.canManage(project, user)) {
            throw new ForbiddenException("Nur die Projektleitung oder die Administration darf das Projekt verwalten.");
        }
        return project;
    }

    private AppUser resolveLeadForCreate(Long leadId, CurrentUser user) {
        if (leadId == null || Objects.equals(leadId, user.id())) {
            return users.getReferenceById(user.id());
        }
        if (!user.isAdmin()) {
            throw new ForbiddenException("Nur die Administration kann eine andere Projektleitung festlegen.");
        }
        return loadPossibleLead(leadId, user);
    }

    private AppUser loadPossibleLead(Long leadId, CurrentUser user) {
        AppUser lead = users.findByIdAndTenantId(leadId, user.tenantId())
                .orElseThrow(() -> new BusinessRuleException("leadId", "Projektleitung wurde nicht gefunden."));
        if (!lead.isActive() || lead.getRole() == Role.EMPLOYEE) {
            throw new BusinessRuleException("leadId",
                    "Projektleitung muss ein aktives Konto mit der Rolle Projektleitung oder Administration sein.");
        }
        return lead;
    }

    private static void validateDates(ProjectRequest request) {
        if (request.startDate() != null && request.dueDate() != null
                && request.dueDate().isBefore(request.startDate())) {
            throw new BusinessRuleException("dueDate", "Das geplante Ende darf nicht vor dem Start liegen.");
        }
    }

    private static void applyFields(Project project, ProjectRequest request) {
        project.setDescription(blankToNull(request.description()));
        project.setStartDate(request.startDate());
        project.setDueDate(request.dueDate());
    }

    private ProjectDetail toDetail(Project project, CurrentUser user) {
        Progress progress = progressFor(List.of(project.getId())).getOrDefault(project.getId(), Progress.of(0, 0));
        return DtoMapper.toDetail(project, progress, AccessPolicy.canManage(project, user));
    }

    /** Fortschritt für mehrere Projekte mit einer einzigen gruppierten Abfrage (kein N+1). */
    private Map<Long, Progress> progressFor(List<Long> projectIds) {
        Map<Long, Progress> result = new HashMap<>();
        if (projectIds.isEmpty()) {
            return result;
        }
        Map<Long, long[]> sums = new HashMap<>();
        for (StatusCount c : tasks.countByProjectAndStatus(projectIds)) {
            long[] totalAndDone = sums.computeIfAbsent(c.projectId(), k -> new long[2]);
            totalAndDone[0] += c.count();
            if (c.status() == TaskStatus.DONE) {
                totalAndDone[1] += c.count();
            }
        }
        sums.forEach((projectId, s) -> result.put(projectId, Progress.of(s[0], s[1])));
        return result;
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
