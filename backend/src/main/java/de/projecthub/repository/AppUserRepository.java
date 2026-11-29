package de.projecthub.repository;

import de.projecthub.domain.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/** Zugriff auf Benutzerkonten. Alle fachlichen Abfragen filtern nach Mandant. */
public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    /** Für die Anmeldung. Benutzernamen sind systemweit eindeutig. */
    Optional<AppUser> findByUsernameIgnoreCase(String username);

    boolean existsByUsernameIgnoreCase(String username);

    Optional<AppUser> findByIdAndTenantId(Long id, Long tenantId);

    List<AppUser> findByTenantIdOrderByFullNameAsc(Long tenantId);

    List<AppUser> findByTenantIdAndActiveTrueOrderByFullNameAsc(Long tenantId);

    /** Lädt mehrere Benutzer, aber nur aus dem angegebenen Mandanten. */
    List<AppUser> findByIdInAndTenantId(Collection<Long> ids, Long tenantId);
}
