package de.projecthub.service;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Role;
import de.projecthub.domain.Tenant;
import de.projecthub.repository.AppUserRepository;
import de.projecthub.repository.TenantRepository;
import de.projecthub.security.CurrentUser;
import de.projecthub.web.dto.CreateUserRequest;
import de.projecthub.web.dto.UpdateUserRequest;
import de.projecthub.web.dto.UserResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Benutzerverwaltung (US-01). Alle Operationen bleiben im Mandanten des angemeldeten Benutzers.
 */
@Service
@Transactional
public class UserService {

    private final AppUserRepository users;
    private final TenantRepository tenants;
    private final PasswordEncoder passwordEncoder;

    public UserService(AppUserRepository users, TenantRepository tenants, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.tenants = tenants;
        this.passwordEncoder = passwordEncoder;
    }

    /** Alle Benutzer des Mandanten (für die Benutzerverwaltung). */
    @Transactional(readOnly = true)
    public List<UserResponse> listAll(CurrentUser currentUser) {
        return users.findByTenantIdOrderByFullNameAsc(currentUser.tenantId()).stream()
                .map(UserResponse::of)
                .toList();
    }

    /** Nur aktive Benutzer (für Auswahllisten wie Mitglieder und zuständige Person). */
    @Transactional(readOnly = true)
    public List<UserResponse> listActive(CurrentUser currentUser) {
        return users.findByTenantIdAndActiveTrueOrderByFullNameAsc(currentUser.tenantId()).stream()
                .map(UserResponse::of)
                .toList();
    }

    public UserResponse create(CreateUserRequest request, CurrentUser currentUser) {
        String username = request.username().trim();
        if (users.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("username", "Dieser Benutzername ist bereits vergeben.");
        }
        Tenant tenant = tenants.getReferenceById(currentUser.tenantId());
        AppUser user = new AppUser(username, passwordEncoder.encode(request.password()),
                request.fullName().trim(), request.email().trim(), request.role(), tenant);
        return UserResponse.of(users.save(user));
    }

    public UserResponse update(Long id, UpdateUserRequest request, CurrentUser currentUser) {
        AppUser user = users.findByIdAndTenantId(id, currentUser.tenantId())
                .orElseThrow(() -> new NotFoundException("Benutzer nicht gefunden."));

        // Schutz vor Selbstaussperrung: Sonst könnte der letzte Admin den Mandanten unbedienbar machen.
        if (user.getId().equals(currentUser.id())) {
            if (!request.active()) {
                throw new BusinessRuleException("active", "Sie können Ihr eigenes Konto nicht deaktivieren.");
            }
            if (request.role() != Role.ADMIN) {
                throw new BusinessRuleException("role", "Sie können sich nicht selbst die Admin-Rolle entziehen.");
            }
        }

        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim());
        user.setRole(request.role());
        user.setActive(request.active());
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }
        return UserResponse.of(user);
    }
}
