package de.projecthub.web.dto;

import de.projecthub.domain.TaskStatus;

import java.time.Instant;
import java.time.LocalDate;

/** Aufgabe, wie sie an das Frontend geht. */
public record TaskResponse(
        Long id,
        Long projectId,
        String title,
        String description,
        TaskStatus status,
        LocalDate dueDate,
        UserRef assignee,
        Instant createdAt,
        Instant updatedAt
) {
}
