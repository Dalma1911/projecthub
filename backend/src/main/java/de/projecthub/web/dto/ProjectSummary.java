package de.projecthub.web.dto;

import de.projecthub.domain.ProjectStatus;

import java.time.LocalDate;

/** Projekt in der Übersicht (Karte mit Fortschrittsbalken). */
public record ProjectSummary(
        Long id,
        String name,
        String description,
        ProjectStatus status,
        LocalDate startDate,
        LocalDate dueDate,
        UserRef lead,
        int memberCount,
        Progress progress
) {
}
