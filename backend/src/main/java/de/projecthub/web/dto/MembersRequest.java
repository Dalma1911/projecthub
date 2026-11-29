package de.projecthub.web.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

/** Neue Mitgliederliste eines Projekts (US-03). Die Projektleitung bleibt immer Mitglied. */
public record MembersRequest(
        @NotNull(message = "Mitgliederliste fehlt")
        List<Long> userIds
) {
}
