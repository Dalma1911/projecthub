package de.projecthub;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Project;
import de.projecthub.domain.Role;
import de.projecthub.domain.Tenant;
import de.projecthub.security.CurrentUser;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Hilfsmethoden für Unit-Tests ohne Datenbank. Die IDs werden per Reflection gesetzt,
 * weil die Entities bewusst keine Setter für IDs haben.
 */
public final class TestData {

    private TestData() {
    }

    public static Tenant tenant(long id) {
        Tenant tenant = new Tenant("Mandant " + id);
        ReflectionTestUtils.setField(tenant, "id", id);
        return tenant;
    }

    public static AppUser user(long id, Role role, Tenant tenant) {
        AppUser user = new AppUser("user" + id, "{noop}x", "Benutzer " + id, "u" + id + "@example.org", role, tenant);
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    public static Project project(long id, AppUser lead, Tenant tenant) {
        Project project = new Project("Projekt " + id, lead, tenant);
        ReflectionTestUtils.setField(project, "id", id);
        return project;
    }

    public static CurrentUser current(AppUser user) {
        return CurrentUser.of(user);
    }
}
