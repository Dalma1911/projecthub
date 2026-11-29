package de.projecthub.service;

/**
 * Verstoß gegen eine Fachregel, z. B. Enddatum vor Startdatum oder Änderung an einem
 * archivierten Projekt (HTTP 400). Optional mit Feldbezug für die Anzeige im Formular.
 */
public class BusinessRuleException extends RuntimeException {

    private final String field;

    public BusinessRuleException(String message) {
        this(null, message);
    }

    public BusinessRuleException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}
