package de.projecthub.web.dto;

import de.projecthub.domain.ProjectStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * Projekt in der Detailansicht. "canManage" sagt dem Frontend, ob es die Verwaltungsknöpfe zeigen soll.
 * Das ist nur eine Anzeigehilfe: Der Server prüft jede Aktion trotzdem selbst.
 */
public record ProjectDetail(
        Long id,
        String name,
        String description,
        ProjectStatus status,
        LocalDate startDate,
        LocalDate dueDate,
        UserRef lead,
        List<UserRef> members,
        Progress progress,
        boolean canManage,
        Instant createdAt
) {
}
