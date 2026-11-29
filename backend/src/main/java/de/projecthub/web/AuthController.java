package de.projecthub.web;

import de.projecthub.repository.AppUserRepository;
import de.projecthub.security.CurrentUser;
import de.projecthub.service.NotFoundException;
import de.projecthub.web.dto.UserResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Anmeldung prüfen. Das Frontend ruft /me mit den eingegebenen Zugangsdaten auf.
 * 200 heißt: Daten stimmen. 401 heißt: falsch oder Konto deaktiviert.
 * Ein Abmelden auf dem Server ist nicht nötig, weil es keine Session gibt.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AppUserRepository users;

    public AuthController(AppUserRepository users) {
        this.users = users;
    }

    @GetMapping("/me")
    @Transactional(readOnly = true)
    public ResponseEntity<UserResponse> me(@AuthenticationPrincipal CurrentUser currentUser) {
        return users.findById(currentUser.id())
                .map(UserResponse::of)
                .map(ResponseEntity::ok)
                .orElseThrow(() -> new NotFoundException("Benutzer nicht gefunden."));
    }
}
