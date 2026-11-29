package de.projecthub.web.dto;

import de.projecthub.domain.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Eingabe zum Anlegen und Bearbeiten einer Aufgabe (US-04).
 * Status ist optional: beim Anlegen Standard "Offen", beim Bearbeiten "unverändert".
 */
public record TaskRequest(
        @NotBlank(message = "Titel ist erforderlich")
        @Size(max = 200, message = "Titel darf höchstens 200 Zeichen lang sein")
        String title,

        @Size(max = 2000, message = "Beschreibung darf höchstens 2000 Zeichen lang sein")
        String description,

        LocalDate dueDate,

        Long assigneeId,

        TaskStatus status
) {
}
