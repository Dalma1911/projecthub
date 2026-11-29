package de.projecthub.repository;

import de.projecthub.domain.Project;
import de.projecthub.domain.ProjectStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/**
 * Zugriff auf Projekte. Leitung und Mitglieder werden per EntityGraph gleich mitgeladen,
 * damit beim Erzeugen der DTOs keine Einzelabfragen pro Projekt entstehen (N+1).
 */
public interface ProjectRepository extends JpaRepository<Project, Long> {

    /**
     * Projekte, die ein Benutzer leitet oder in denen er Mitglied ist (Projektleitung, Mitarbeitende).
     * Die Unterabfrage verhindert doppelte Treffer durch den Join auf die Mitglieder.
     */
    @EntityGraph(attributePaths = {"lead", "members"})
    @Query("""
            select p from Project p
            where p.tenant.id = :tenantId
              and p.status in :statuses
              and (p.lead.id = :userId
                   or exists (select 1 from Project p2 join p2.members m
                              where p2 = p and m.id = :userId))
            order by p.createdAt desc
            """)
    List<Project> findVisibleForUser(@Param("tenantId") Long tenantId,
                                     @Param("userId") Long userId,
                                     @Param("statuses") Collection<ProjectStatus> statuses);

    /** Alle Projekte eines Mandanten (Administration). */
    @EntityGraph(attributePaths = {"lead", "members"})
    @Query("""
            select p from Project p
            where p.tenant.id = :tenantId
              and p.status in :statuses
            order by p.createdAt desc
            """)
    List<Project> findAllForTenant(@Param("tenantId") Long tenantId,
                                   @Param("statuses") Collection<ProjectStatus> statuses);

    /** Ein Projekt, aber nur innerhalb des eigenen Mandanten. Fremde Mandanten liefern "nicht gefunden". */
    @EntityGraph(attributePaths = {"lead", "members"})
    Optional<Project> findByIdAndTenantId(Long id, Long tenantId);
}
