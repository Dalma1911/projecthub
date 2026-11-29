package de.projecthub.service;

/**
 * Objekt existiert nicht oder gehört zu einem anderen Mandanten (HTTP 404).
 * Bei fremden Mandanten bewusst 404 statt 403, damit die Existenz nicht verraten wird.
 */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }
}
