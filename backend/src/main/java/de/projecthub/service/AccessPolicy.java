package de.projecthub.service;

import de.projecthub.domain.Project;
import de.projecthub.security.CurrentUser;

import java.util.Objects;

/**
 * Objektbezogene Berechtigungsprüfung (Ebene 3 von 3, Zero Trust).
 * Zustandslos und ohne Datenbankzugriff, dadurch einfach per Unit-Test prüfbar.
 */
public final class AccessPolicy {

    private AccessPolicy() {
    }

    /** Sehen (und Aufgaben bearbeiten): gleicher Mandant und Admin, Projektleitung oder Mitglied. */
    public static boolean canView(Project project, CurrentUser user) {
        if (!sameTenant(project, user)) {
            return false;
        }
        return user.isAdmin() || project.isLeadOrMember(user.id());
    }

    /** Verwalten (Stammdaten, Mitglieder, Archivieren): gleicher Mandant und Admin oder Projektleitung. */
    public static boolean canManage(Project project, CurrentUser user) {
        if (!sameTenant(project, user)) {
            return false;
        }
        return user.isAdmin() || Objects.equals(project.getLead().getId(), user.id());
    }

    private static boolean sameTenant(Project project, CurrentUser user) {
        return project.getTenant() != null && Objects.equals(project.getTenant().getId(), user.tenantId());
    }
}
