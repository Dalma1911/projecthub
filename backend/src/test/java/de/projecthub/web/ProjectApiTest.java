package de.projecthub.web;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Project;
import de.projecthub.domain.Role;
import de.projecthub.domain.Tenant;
import de.projecthub.repository.AppUserRepository;
import de.projecthub.repository.ProjectRepository;
import de.projecthub.repository.TenantRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** US-02, US-03, US-06, US-08: Projekte über die REST-API mit echter Security und Datenbank. */
class ProjectApiTest extends ApiTestBase {

    @Autowired
    private ProjectRepository projects;
    @Autowired
    private AppUserRepository users;
    @Autowired
    private TenantRepository tenants;

    @Test
    void employeeSeesOnlyAssignedProjects() throws Exception {
        mvc.perform(get("/api/projects").with(as("max")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name").value(containsInAnyOrder("Kundenportal Stadtwerke Nord")));
    }

    @Test
    void projectLeadSeesOwnAndAssignedProjects() throws Exception {
        mvc.perform(get("/api/projects").with(as("sara")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
        mvc.perform(get("/api/projects").with(as("tom")))
                .andExpect(jsonPath("$[*].name").value(containsInAnyOrder("ERP-Migration Müller AG")));
    }

    @Test
    void adminSeesAllActiveProjectsAndArchivedOnRequest() throws Exception {
        mvc.perform(get("/api/projects").with(as("admin")))
                .andExpect(jsonPath("$.length()").value(2));
        mvc.perform(get("/api/projects").param("includeArchived", "true").with(as("admin")))
                .andExpect(jsonPath("$.length()").value(3));
    }

    @Test
    void listContainsCalculatedProgress() throws Exception {
        mvc.perform(get("/api/projects").with(as("lea")))
                .andExpect(jsonPath("$[0].name").value("Kundenportal Stadtwerke Nord"))
                .andExpect(jsonPath("$[0].progress.total").value(5))
                .andExpect(jsonPath("$[0].progress.done").value(2))
                .andExpect(jsonPath("$[0].progress.percent").value(40))
                .andExpect(jsonPath("$[0].memberCount").value(3))
                .andExpect(jsonPath("$[0].lead.fullName").value("Lea Lehmann"));
    }

    @Test
    void foreignProjectByUrlReturns403() throws Exception {
        mvc.perform(get("/api/projects/" + projectId("ERP-Migration Müller AG")).with(as("max")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("Kein Zugriff auf dieses Projekt."));
    }

    @Test
    void projectOfOtherTenantReturns404() throws Exception {
        Tenant other = tenants.save(new Tenant("Andere Firma"));
        AppUser stranger = users.save(new AppUser("fremd", "{noop}x", "Fremd", "f@example.org", Role.ADMIN, other));
        Project foreign = projects.save(new Project("Geheim", stranger, other));

        mvc.perform(get("/api/projects/" + foreign.getId()).with(as("admin")))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/projects").param("includeArchived", "true").with(as("admin")))
                .andExpect(jsonPath("$[*].name").value(not(hasItem("Geheim"))));
    }

    @Test
    void detailShowsMembersAndManageFlag() throws Exception {
        Long id = projectId("Kundenportal Stadtwerke Nord");
        mvc.perform(get("/api/projects/" + id).with(as("lea")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.members.length()").value(3))
                .andExpect(jsonPath("$.canManage").value(true));
        mvc.perform(get("/api/projects/" + id).with(as("max")))
                .andExpect(jsonPath("$.canManage").value(false));
    }

    @Test
    void employeeCannotCreateProject() throws Exception {
        mvc.perform(post("/api/projects").with(as("max"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "Neu"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void projectLeadCreatesProjectAndBecomesLeadAndMember() throws Exception {
        mvc.perform(post("/api/projects").with(as("tom"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "Intranet Kanzlei Fuchs", "startDate", "2026-12-01",
                                "dueDate", "2027-03-31"))))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", startsWith("/api/projects/")))
                .andExpect(jsonPath("$.lead.username").value("tom"))
                .andExpect(jsonPath("$.members[0].username").value("tom"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.progress.total").value(0));
    }

    @Test
    void createValidatesNameAndDates() throws Exception {
        Map<String, Object> body = new HashMap<>();
        body.put("name", " ");
        mvc.perform(post("/api/projects").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON).content(json(body)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").value("Projektname ist erforderlich"));

        mvc.perform(post("/api/projects").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "X", "startDate", "2026-12-01", "dueDate", "2026-11-01"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.dueDate").exists());
    }

    @Test
    void otherProjectLeadCannotEditProject() throws Exception {
        Long id = projectId("Kundenportal Stadtwerke Nord");
        mvc.perform(put("/api/projects/" + id).with(as("tom"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "Übernommen"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void archiveHidesProjectAndMakesItReadOnlyRestoreReactivates() throws Exception {
        Long id = projectId("Kundenportal Stadtwerke Nord");

        mvc.perform(post("/api/projects/" + id + "/archive").with(as("lea")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ARCHIVED"));
        mvc.perform(get("/api/projects").with(as("max")))
                .andExpect(jsonPath("$.length()").value(0));
        mvc.perform(put("/api/projects/" + id).with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "Neu"))))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/projects/" + id + "/restore").with(as("lea")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
    }

    @Test
    void leadAssignsMembersAndStaysMember() throws Exception {
        Long id = projectId("Kundenportal Stadtwerke Nord");
        Long jonas = users.findByUsernameIgnoreCase("jonas").orElseThrow().getId();

        mvc.perform(put("/api/projects/" + id + "/members").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("userIds", List.of(jonas)))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.members[*].username").value(containsInAnyOrder("lea", "jonas")));

        // Max ist nicht mehr Mitglied und verliert damit den Zugriff
        mvc.perform(get("/api/projects/" + id).with(as("max")))
                .andExpect(status().isForbidden());
    }

    @Test
    void memberCannotChangeMembers() throws Exception {
        Long id = projectId("Kundenportal Stadtwerke Nord");
        mvc.perform(put("/api/projects/" + id + "/members").with(as("max"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("userIds", List.of()))))
                .andExpect(status().isForbidden());
    }

    private Long projectId(String name) {
        return projects.findAll().stream()
                .filter(p -> p.getName().equals(name))
                .findFirst().orElseThrow().getId();
    }
}
