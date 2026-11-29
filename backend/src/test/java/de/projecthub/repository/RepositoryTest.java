package de.projecthub.repository;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Project;
import de.projecthub.domain.ProjectStatus;
import de.projecthub.domain.Role;
import de.projecthub.domain.Task;
import de.projecthub.domain.TaskStatus;
import de.projecthub.domain.Tenant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Persistenztests der JPQL-Abfragen mit einer H2-In-Memory-Datenbank.
 * Geprüft werden Sichtbarkeit je Rolle, keine Duplikate, Mandantentrennung und die Status-Zählung.
 */
@DataJpaTest
class RepositoryTest {

    private static final Set<ProjectStatus> ONLY_ACTIVE = EnumSet.of(ProjectStatus.ACTIVE);
    private static final Set<ProjectStatus> ALL = EnumSet.allOf(ProjectStatus.class);

    @Autowired
    private TestEntityManager em;
    @Autowired
    private ProjectRepository projects;
    @Autowired
    private TaskRepository tasks;
    @Autowired
    private AppUserRepository users;

    private Tenant tenantA;
    private AppUser lea;
    private AppUser tom;
    private AppUser max;
    private AppUser sara;
    private Project portal;
    private Project erp;
    private Project archived;
    private Project foreign;

    @BeforeEach
    void setUp() {
        tenantA = em.persist(new Tenant("Firma A"));
        Tenant tenantB = em.persist(new Tenant("Firma B"));

        lea = em.persist(user("lea", Role.PROJECT_LEAD, tenantA));
        tom = em.persist(user("tom", Role.PROJECT_LEAD, tenantA));
        max = em.persist(user("max", Role.EMPLOYEE, tenantA));
        sara = em.persist(user("sara", Role.EMPLOYEE, tenantA));
        AppUser stranger = em.persist(user("fremd", Role.PROJECT_LEAD, tenantB));

        portal = new Project("Kundenportal", lea, tenantA);
        portal.getMembers().addAll(List.of(max, sara));
        em.persist(portal);

        erp = new Project("ERP-Migration", tom, tenantA);
        erp.getMembers().add(sara);
        em.persist(erp);

        archived = new Project("Website alt", lea, tenantA);
        archived.getMembers().add(max);
        archived.setStatus(ProjectStatus.ARCHIVED);
        em.persist(archived);

        foreign = new Project("Fremdprojekt", stranger, tenantB);
        foreign.getMembers().add(stranger);
        em.persist(foreign);

        em.flush();
        em.clear();
    }

    @Test
    void employeeSeesOnlyAssignedActiveProjects() {
        List<Project> result = projects.findVisibleForUser(tenantA.getId(), max.getId(), ONLY_ACTIVE);
        assertThat(result).extracting(Project::getName).containsExactly("Kundenportal");
    }

    @Test
    void archivedProjectsAppearOnlyWhenRequested() {
        List<Project> result = projects.findVisibleForUser(tenantA.getId(), max.getId(), ALL);
        assertThat(result).extracting(Project::getName).containsExactlyInAnyOrder("Kundenportal", "Website alt");
    }

    @Test
    void memberOfSeveralProjectsGetsNoDuplicates() {
        List<Project> result = projects.findVisibleForUser(tenantA.getId(), sara.getId(), ALL);
        assertThat(result).extracting(Project::getName).containsExactlyInAnyOrder("Kundenportal", "ERP-Migration");
    }

    @Test
    void projectLeadSeesOwnProjects() {
        List<Project> result = projects.findVisibleForUser(tenantA.getId(), lea.getId(), ALL);
        assertThat(result).extracting(Project::getName).containsExactlyInAnyOrder("Kundenportal", "Website alt");
    }

    @Test
    void tenantQueryNeverReturnsForeignProjects() {
        List<Project> result = projects.findAllForTenant(tenantA.getId(), ALL);
        assertThat(result).hasSize(3).extracting(Project::getName).doesNotContain("Fremdprojekt");
        assertThat(projects.findByIdAndTenantId(foreign.getId(), tenantA.getId())).isEmpty();
    }

    @Test
    void usersAreFilteredByTenant() {
        assertThat(users.findByTenantIdOrderByFullNameAsc(tenantA.getId())).hasSize(4);
        assertThat(users.findByUsernameIgnoreCase("LEA")).isPresent();
    }

    @Test
    void countsTasksPerProjectAndStatus() {
        Project p = em.find(Project.class, portal.getId());
        AppUser creator = em.find(AppUser.class, lea.getId());
        em.persist(task("A", p, creator, TaskStatus.DONE));
        em.persist(task("B", p, creator, TaskStatus.DONE));
        em.persist(task("C", p, creator, TaskStatus.OPEN));
        em.flush();

        List<StatusCount> counts = tasks.countByProjectAndStatus(List.of(portal.getId(), erp.getId()));

        assertThat(counts).containsExactlyInAnyOrder(
                new StatusCount(portal.getId(), TaskStatus.DONE, 2),
                new StatusCount(portal.getId(), TaskStatus.OPEN, 1));
    }

    private static AppUser user(String username, Role role, Tenant tenant) {
        return new AppUser(username, "{noop}x", username, username + "@example.org", role, tenant);
    }

    private static Task task(String title, Project project, AppUser creator, TaskStatus status) {
        Task t = new Task(title, project, creator);
        t.setStatus(status);
        return t;
    }
}
