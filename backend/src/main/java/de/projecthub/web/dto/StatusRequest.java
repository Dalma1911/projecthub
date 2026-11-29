package de.projecthub.web.dto;

import de.projecthub.domain.TaskStatus;
import jakarta.validation.constraints.NotNull;

/** Nur den Status einer Aufgabe ändern (US-05), z. B. direkt aus der Aufgabenliste. */
public record StatusRequest(
        @NotNull(message = "Status ist erforderlich")
        TaskStatus status
) {
}
