package de.projecthub.domain;

/** Rollen im System. Gespeichert als Text (EnumType.STRING). */
public enum Role {
    /** Benutzerverwaltung, sieht und verwaltet alle Projekte des Mandanten. */
    ADMIN,
    /** Legt Projekte an und verwaltet die eigenen Projekte. */
    PROJECT_LEAD,
    /** Arbeitet in zugeordneten Projekten. */
    EMPLOYEE
}
