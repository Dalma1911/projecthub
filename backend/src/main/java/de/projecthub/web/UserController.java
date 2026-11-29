package de.projecthub.web;

import de.projecthub.security.CurrentUser;
import de.projecthub.service.UserService;
import de.projecthub.web.dto.UserResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Aktive Benutzer des eigenen Mandanten, z. B. für die Auswahl von Mitgliedern. */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserResponse> listActive(@AuthenticationPrincipal CurrentUser currentUser) {
        return userService.listActive(currentUser);
    }
}
