package de.projecthub.service;

/** Benutzer ist angemeldet, darf dieses Objekt aber nicht sehen oder ändern (HTTP 403). */
public class ForbiddenException extends RuntimeException {

    public ForbiddenException(String message) {
        super(message);
    }
}
