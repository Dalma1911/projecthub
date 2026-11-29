package de.projecthub.config;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Project;
import de.projecthub.domain.ProjectStatus;
import de.projecthub.domain.Role;
import de.projecthub.domain.Task;
import de.projecthub.domain.TaskStatus;
import de.projecthub.domain.Tenant;
import de.projecthub.repository.AppUserRepository;
import de.projecthub.repository.ProjectRepository;
import de.projecthub.repository.TaskRepository;
import de.projecthub.repository.TenantRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Legt beim ersten Start Demo-Daten an (nur wenn die Datenbank leer ist).
 * Alle Namen sind erfunden. Passwort für alle Demo-Konten: demo1234
 */
@Component
@ConditionalOnProperty(name = "projecthub.demo-data", havingValue = "true")
public class DataInitializer implements ApplicationRunner {

    /** Öffentlich bekanntes Demo-Passwort, nur für die lokale Abnahme gedacht. */
    public static final String DEMO_PASSWORD = "demo1234";
    public static final String DEMO_TENANT = "Demo IT-Service GmbH";

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final TenantRepository tenants;
    private final AppUserRepository users;
    private final ProjectRepository projects;
    private final TaskRepository tasks;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(TenantRepository tenants, AppUserRepository users, ProjectRepository projects,
                           TaskRepository tasks, PasswordEncoder passwordEncoder) {
        this.tenants = tenants;
        this.users = users;
        this.projects = projects;
        this.tasks = tasks;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (tenants.count() > 0) {
            return;
        }
        log.info("Leere Datenbank erkannt, lege Demo-Daten an.");
        Tenant tenant = tenants.save(new Tenant(DEMO_TENANT));
        // Den Hash nur einmal berechnen, BCrypt ist absichtlich langsam
        String hash = passwordEncoder.encode(DEMO_PASSWORD);

        users.save(new AppUser("admin", hash, "Anna Admin", "anna.admin@example.org", Role.ADMIN, tenant));
        AppUser lea = users.save(new AppUser("lea", hash, "Lea Lehmann", "lea.lehmann@example.org", Role.PROJECT_LEAD, tenant));
        AppUser tom = users.save(new AppUser("tom", hash, "Tom Becker", "tom.becker@example.org", Role.PROJECT_LEAD, tenant));
        AppUser max = users.save(new AppUser("max", hash, "Max Müller", "max.mueller@example.org", Role.EMPLOYEE, tenant));
        AppUser sara = users.save(new AppUser("sara", hash, "Sara Schulz", "sara.schulz@example.org", Role.EMPLOYEE, tenant));
        AppUser jonas = users.save(new AppUser("jonas", hash, "Jonas Weber", "jonas.weber@example.org", Role.EMPLOYEE, tenant));

        LocalDate today = LocalDate.now();

        // Projekt 1: Lea leitet, Max und Sara arbeiten mit. 5 Aufgaben, davon 2 erledigt (40 %)
        Project portal = new Project("Kundenportal Stadtwerke Nord", lea, tenant);
        portal.setDescription("Self-Service-Portal für Zählerstände, Abschläge und Rechnungen.");
        portal.setStartDate(today.minusWeeks(6));
        portal.setDueDate(today.plusWeeks(8));
        portal.getMembers().addAll(List.of(max, sara));
        projects.save(portal);
        tasks.saveAll(List.of(
                task("Anforderungen mit Fachbereich abstimmen", portal, lea, sara, TaskStatus.DONE, today.minusWeeks(4)),
                task("Datenmodell für Zählerstände entwerfen", portal, lea, max, TaskStatus.DONE, today.minusWeeks(2)),
                task("Login über Kundennummer umsetzen", portal, lea, max, TaskStatus.IN_PROGRESS, today.plusDays(5)),
                task("Rechnungs-PDFs anbinden", portal, lea, sara, TaskStatus.IN_PROGRESS, today.minusDays(2)),
                task("Lasttest vorbereiten", portal, lea, null, TaskStatus.OPEN, today.plusWeeks(6))));

        // Projekt 2: Tom leitet, Jonas und Sara arbeiten mit. Max ist nicht beteiligt (Rechte-Demo)
        Project erp = new Project("ERP-Migration Müller AG", tom, tenant);
        erp.setDescription("Umzug der Warenwirtschaft auf das neue ERP-System inklusive Datenübernahme.");
        erp.setStartDate(today.minusWeeks(3));
        erp.setDueDate(today.plusMonths(4));
        erp.getMembers().addAll(List.of(jonas, sara));
        projects.save(erp);
        tasks.saveAll(List.of(
                task("Altdaten analysieren", erp, tom, jonas, TaskStatus.DONE, today.minusWeeks(1)),
                task("Schnittstelle zur Buchhaltung klären", erp, tom, sara, TaskStatus.IN_PROGRESS, today.plusWeeks(2)),
                task("Testmigration durchführen", erp, tom, jonas, TaskStatus.OPEN, today.plusWeeks(5))));

        // Projekt 3: abgeschlossen und archiviert, 100 %
        Project website = new Project("Website-Relaunch Bäckerei Schmidt", lea, tenant);
        website.setDescription("Neue Website mit Filialfinder und Online-Vorbestellung.");
        website.setStartDate(today.minusMonths(5));
        website.setDueDate(today.minusMonths(1));
        website.getMembers().add(max);
        projects.save(website);
        tasks.saveAll(List.of(
                task("Design abstimmen", website, lea, max, TaskStatus.DONE, today.minusMonths(4)),
                task("Filialfinder umsetzen", website, lea, max, TaskStatus.DONE, today.minusMonths(2))));
        website.setStatus(ProjectStatus.ARCHIVED);

        log.info("Demo-Daten angelegt: 6 Benutzer, 3 Projekte, 10 Aufgaben.");
    }

    private static Task task(String title, Project project, AppUser creator, AppUser assignee,
                             TaskStatus status, LocalDate dueDate) {
        Task task = new Task(title, project, creator);
        task.setAssignee(assignee);
        task.setStatus(status);
        task.setDueDate(dueDate);
        return task;
    }
}
