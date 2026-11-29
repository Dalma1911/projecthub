package de.projecthub.web.dto;

import de.projecthub.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Eingabe beim Bearbeiten eines Benutzers. Der Benutzername ist nicht änderbar.
 * Das Passwort ist optional: leer bzw. null heißt "Passwort bleibt".
 */
public record UpdateUserRequest(
        @NotBlank(message = "Name ist erforderlich")
        @Size(max = 100, message = "Name darf höchstens 100 Zeichen lang sein")
        String fullName,

        @NotBlank(message = "E-Mail ist erforderlich")
        @Email(message = "E-Mail-Adresse ist ungültig")
        @Size(max = 150, message = "E-Mail darf höchstens 150 Zeichen lang sein")
        String email,

        @NotNull(message = "Rolle ist erforderlich")
        Role role,

        @NotNull(message = "Status ist erforderlich")
        Boolean active,

        @Size(min = 8, max = 100, message = "Passwort muss mindestens 8 Zeichen lang sein")
        String password
) {
}
