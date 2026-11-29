package de.projecthub.repository;

import de.projecthub.domain.TaskStatus;

/** Ergebnis der gruppierten Zählung: Anzahl Aufgaben je Projekt und Status. */
public record StatusCount(Long projectId, TaskStatus status, long count) {
}
