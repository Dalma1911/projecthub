package de.projecthub.web;

import de.projecthub.repository.AppUserRepository;
import de.projecthub.repository.ProjectRepository;
import de.projecthub.repository.TaskRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.util.HashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** US-04, US-05 und US-06: Aufgaben anlegen, bearbeiten, Status ändern und Auswirkung auf den Fortschritt. */
class TaskApiTest extends ApiTestBase {

    @Autowired
    private ProjectRepository projects;
    @Autowired
    private TaskRepository tasks;
    @Autowired
    private AppUserRepository users;

    @Test
    void memberListsTasksOfProject() throws Exception {
        mvc.perform(get("/api/projects/" + projectId("Kundenportal Stadtwerke Nord") + "/tasks").with(as("max")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(5))
                .andExpect(jsonPath("$[0].title").value("Anforderungen mit Fachbereich abstimmen"));
    }

    @Test
    void nonMemberCannotListTasks() throws Exception {
        mvc.perform(get("/api/projects/" + projectId("ERP-Migration Müller AG") + "/tasks").with(as("max")))
                .andExpect(status().isForbidden());
    }

    @Test
    void employeeCreatesTaskWithMemberAsAssignee() throws Exception {
        Long sara = userId("sara");
        mvc.perform(post("/api/projects/" + projectId("Kundenportal Stadtwerke Nord") + "/tasks").with(as("max"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "Testkonzept schreiben", "assigneeId", sara,
                                "dueDate", "2026-12-15"))))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andExpect(jsonPath("$.assignee.username").value("sara"))
                .andExpect(jsonPath("$.dueDate").value("2026-12-15"));
    }

    @Test
    void assigneeMustBeProjectMember() throws Exception {
        Long jonas = userId("jonas");
        mvc.perform(post("/api/projects/" + projectId("Kundenportal Stadtwerke Nord") + "/tasks").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "X", "assigneeId", jonas))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.assigneeId").exists());
    }

    @Test
    void titleIsRequired() throws Exception {
        Map<String, Object> body = new HashMap<>();
        body.put("title", "");
        mvc.perform(post("/api/projects/" + projectId("Kundenportal Stadtwerke Nord") + "/tasks").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON).content(json(body)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title").value("Titel ist erforderlich"));
    }

    @Test
    void archivedProjectAcceptsNoNewTasksOrStatusChanges() throws Exception {
        Long website = projectId("Website-Relaunch Bäckerei Schmidt");
        mvc.perform(post("/api/projects/" + website + "/tasks").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "Nachtrag"))))
                .andExpect(status().isBadRequest());

        Long taskId = tasks.findByProjectIdOrderByCreatedAtAscIdAsc(website).get(0).getId();
        mvc.perform(patch("/api/tasks/" + taskId + "/status").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("status", "OPEN"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void nonMemberCannotChangeStatusByUrl() throws Exception {
        Long erp = projectId("ERP-Migration Müller AG");
        Long taskId = tasks.findByProjectIdOrderByCreatedAtAscIdAsc(erp).get(0).getId();
        mvc.perform(patch("/api/tasks/" + taskId + "/status").with(as("max"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("status", "DONE"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidStatusValueReturns400() throws Exception {
        Long taskId = tasks.findByProjectIdOrderByCreatedAtAscIdAsc(projectId("Kundenportal Stadtwerke Nord"))
                .get(0).getId();
        mvc.perform(patch("/api/tasks/" + taskId + "/status").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"FERTIG\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updateChangesFieldsAndKeepsStatusWhenOmitted() throws Exception {
        Long taskId = tasks.findByProjectIdOrderByCreatedAtAscIdAsc(projectId("Kundenportal Stadtwerke Nord"))
                .get(2).getId();
        mvc.perform(put("/api/tasks/" + taskId).with(as("max"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "Login über Kundennummer und E-Mail", "description", "inkl. 2FA"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Login über Kundennummer und E-Mail"))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.assignee").doesNotExist());
    }

    /** Kompletter Ablauf: Projekt anlegen, zwei Aufgaben, eine erledigt → Fortschritt 50 %. */
    @Test
    void completingTaskUpdatesProgress() throws Exception {
        String location = mvc.perform(post("/api/projects").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "Ablauftest"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getHeader("Location");

        mvc.perform(get(location).with(as("lea")))
                .andExpect(jsonPath("$.progress.total").value(0));

        String taskJson = mvc.perform(post(location + "/tasks").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "Aufgabe 1"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        mvc.perform(post(location + "/tasks").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "Aufgabe 2"))))
                .andExpect(status().isCreated());

        long taskId = objectMapper.readTree(taskJson).get("id").asLong();
        mvc.perform(patch("/api/tasks/" + taskId + "/status").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("status", "DONE"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DONE"));

        mvc.perform(get(location).with(as("lea")))
                .andExpect(jsonPath("$.progress.total").value(2))
                .andExpect(jsonPath("$.progress.done").value(1))
                .andExpect(jsonPath("$.progress.percent").value(50));
    }

    private Long projectId(String name) {
        return projects.findAll().stream()
                .filter(p -> p.getName().equals(name))
                .findFirst().orElseThrow().getId();
    }

    private Long userId(String username) {
        return users.findByUsernameIgnoreCase(username).orElseThrow().getId();
    }
}
