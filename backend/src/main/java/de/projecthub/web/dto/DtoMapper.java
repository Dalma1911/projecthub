package de.projecthub.web.dto;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Project;
import de.projecthub.domain.Task;

import java.util.Comparator;
import java.util.List;

/**
 * Wandelt Entities in DTOs um. Die Entities verlassen nie die Service-Schicht,
 * dadurch bleibt die API stabil, auch wenn sich das Datenmodell ändert.
 */
public final class DtoMapper {

    private DtoMapper() {
    }

    public static ProjectSummary toSummary(Project p, Progress progress) {
        return new ProjectSummary(p.getId(), p.getName(), p.getDescription(), p.getStatus(),
                p.getStartDate(), p.getDueDate(), UserRef.of(p.getLead()), p.getMembers().size(), progress);
    }

    public static ProjectDetail toDetail(Project p, Progress progress, boolean canManage) {
        List<UserRef> members = p.getMembers().stream()
                .sorted(Comparator.comparing(AppUser::getFullName))
                .map(UserRef::of)
                .toList();
        return new ProjectDetail(p.getId(), p.getName(), p.getDescription(), p.getStatus(),
                p.getStartDate(), p.getDueDate(), UserRef.of(p.getLead()), members, progress, canManage,
                p.getCreatedAt());
    }

    public static TaskResponse toTask(Task t) {
        return new TaskResponse(t.getId(), t.getProject().getId(), t.getTitle(), t.getDescription(),
                t.getStatus(), t.getDueDate(), UserRef.of(t.getAssignee()), t.getCreatedAt(), t.getUpdatedAt());
    }
}
