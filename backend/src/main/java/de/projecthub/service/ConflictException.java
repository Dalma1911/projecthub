package de.projecthub.service;

/** Konflikt mit vorhandenen Daten, z. B. Benutzername schon vergeben (HTTP 409). */
public class ConflictException extends RuntimeException {

    private final String field;

    public ConflictException(String field, String message) {
        super(message);
        this.field = field;
    }

    /** Betroffenes Eingabefeld, damit das Frontend die Meldung am Feld anzeigen kann. */
    public String getField() {
        return field;
    }
}
