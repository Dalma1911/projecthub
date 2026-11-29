package de.projecthub.repository;

import de.projecthub.domain.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/** Zugriff auf Mandanten. */
public interface TenantRepository extends JpaRepository<Tenant, Long> {

    Optional<Tenant> findByName(String name);
}
