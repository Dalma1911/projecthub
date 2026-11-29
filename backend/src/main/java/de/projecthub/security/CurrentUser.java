package de.projecthub.security;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Role;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Angemeldeter Benutzer, wie ihn Spring Security im SecurityContext hält.
 * Enthält zusätzlich id, Mandant und Rolle, damit Services ohne weitere DB-Abfrage prüfen können.
 */
public record CurrentUser(
        Long id,
        Long tenantId,
        String username,
        String passwordHash,
        String fullName,
        Role role,
        boolean active
) implements UserDetails {

    /** Baut den CurrentUser aus der Entity. */
    public static CurrentUser of(AppUser user) {
        return new CurrentUser(user.getId(), user.getTenant().getId(), user.getUsername(),
                user.getPasswordHash(), user.getFullName(), user.getRole(), user.isActive());
    }

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // Spring erwartet das Präfix "ROLE_" für hasRole(...)
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return username;
    }

    /** Deaktivierte Konten werden von Spring Security bei der Anmeldung abgewiesen. */
    @Override
    public boolean isEnabled() {
        return active;
    }

    /** Passwort-Hash nie in Logs ausgeben. */
    @Override
    public String toString() {
        return "CurrentUser[id=" + id + ", username=" + username + ", role=" + role + "]";
    }
}
