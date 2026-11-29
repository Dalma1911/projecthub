package de.projecthub.web.dto;

/**
 * Fortschritt eines Projekts (US-06): erledigte Aufgaben im Verhältnis zu allen Aufgaben.
 * Wird bei jeder Abfrage berechnet und nicht gespeichert, damit keine Redundanz entsteht.
 */
public record Progress(long total, long done, int percent) {

    public static Progress of(long total, long done) {
        if (total <= 0) {
            return new Progress(0, 0, 0);
        }
        int percent = (int) Math.round(done * 100.0 / total);
        return new Progress(total, done, percent);
    }
}
