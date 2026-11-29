package de.projecthub.web;

import de.projecthub.security.CurrentUser;
import de.projecthub.service.UserService;
import de.projecthub.web.dto.CreateUserRequest;
import de.projecthub.web.dto.UpdateUserRequest;
import de.projecthub.web.dto.UserResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

/**
 * Benutzerverwaltung für Admins (US-01).
 * Doppelt abgesichert: URL-Regel /api/admin/** in der SecurityConfig und @PreAuthorize hier.
 */
@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserResponse> list(@AuthenticationPrincipal CurrentUser currentUser) {
        return userService.listAll(currentUser);
    }

    @PostMapping
    public ResponseEntity<UserResponse> create(@Valid @RequestBody CreateUserRequest request,
                                               @AuthenticationPrincipal CurrentUser currentUser) {
        UserResponse created = userService.create(request, currentUser);
        return ResponseEntity.created(URI.create("/api/admin/users/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest request,
                               @AuthenticationPrincipal CurrentUser currentUser) {
        return userService.update(id, request, currentUser);
    }
}
