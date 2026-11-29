package de.projecthub.web.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Eingabe zum Anlegen und Bearbeiten eines Projekts (US-02).
 * leadId ist optional. Ohne Angabe wird der angemeldete Benutzer Projektleitung.
 * Die Regel "Ende nicht vor Start" prüft der ProjectService.
 */
public record ProjectRequest(
        @NotBlank(message = "Projektname ist erforderlich")
        @Size(max = 120, message = "Projektname darf höchstens 120 Zeichen lang sein")
        String name,

        @Size(max = 2000, message = "Beschreibung darf höchstens 2000 Zeichen lang sein")
        String description,

        LocalDate startDate,

        LocalDate dueDate,

        Long leadId
) {
}
