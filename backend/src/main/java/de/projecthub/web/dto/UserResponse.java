package de.projecthub.web.dto;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Role;

/** Benutzer, wie er an das Frontend geht. Enthält nie den Passwort-Hash. */
public record UserResponse(Long id, String username, String fullName, String email, Role role, boolean active) {

    public static UserResponse of(AppUser user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getFullName(),
                user.getEmail(), user.getRole(), user.isActive());
    }
}
