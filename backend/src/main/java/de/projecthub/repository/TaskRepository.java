package de.projecthub.repository;

import de.projecthub.domain.Task;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/** Zugriff auf Aufgaben. */
public interface TaskRepository extends JpaRepository<Task, Long> {

    @EntityGraph(attributePaths = {"assignee"})
    List<Task> findByProjectIdOrderByCreatedAtAscIdAsc(Long projectId);

    /** Eine Aufgabe inklusive Projekt, damit die Berechtigung geprüft werden kann. */
    @EntityGraph(attributePaths = {"project", "project.lead", "project.members", "assignee"})
    @Query("select t from Task t where t.id = :id and t.project.tenant.id = :tenantId")
    Optional<Task> findByIdAndTenantId(@Param("id") Long id, @Param("tenantId") Long tenantId);

    /**
     * Zählt die Aufgaben je Projekt und Status in einer einzigen Abfrage.
     * Daraus wird der Fortschritt für die Projektliste berechnet.
     */
    @Query("""
            select new de.projecthub.repository.StatusCount(t.project.id, t.status, count(t))
            from Task t
            where t.project.id in :projectIds
            group by t.project.id, t.status
            """)
    List<StatusCount> countByProjectAndStatus(@Param("projectIds") Collection<Long> projectIds);
}
