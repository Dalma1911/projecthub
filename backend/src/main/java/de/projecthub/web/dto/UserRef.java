package de.projecthub.web.dto;

import de.projecthub.domain.AppUser;

/** Kurzform eines Benutzers für Anzeigen (Leitung, Mitglieder, zuständige Person). */
public record UserRef(Long id, String username, String fullName) {

    public static UserRef of(AppUser user) {
        return user == null ? null : new UserRef(user.getId(), user.getUsername(), user.getFullName());
    }
}
