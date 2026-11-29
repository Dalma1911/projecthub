package de.projecthub.web.dto;

import de.projecthub.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Eingabe beim Anlegen eines Benutzers (US-01). */
public record CreateUserRequest(
        @NotBlank(message = "Benutzername ist erforderlich")
        @Size(min = 3, max = 50, message = "Benutzername muss 3 bis 50 Zeichen lang sein")
        @Pattern(regexp = "[A-Za-z0-9._-]+", message = "Nur Buchstaben, Ziffern, Punkt, Bindestrich und Unterstrich")
        String username,

        @NotBlank(message = "Passwort ist erforderlich")
        @Size(min = 8, max = 100, message = "Passwort muss mindestens 8 Zeichen lang sein")
        String password,

        @NotBlank(message = "Name ist erforderlich")
        @Size(max = 100, message = "Name darf höchstens 100 Zeichen lang sein")
        String fullName,

        @NotBlank(message = "E-Mail ist erforderlich")
        @Email(message = "E-Mail-Adresse ist ungültig")
        @Size(max = 150, message = "E-Mail darf höchstens 150 Zeichen lang sein")
        String email,

        @NotNull(message = "Rolle ist erforderlich")
        Role role
) {
}
