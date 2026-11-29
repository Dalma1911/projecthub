package de.projecthub.web;

import de.projecthub.repository.AppUserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.util.HashMap;
import java.util.Map;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** US-01: Admin verwaltet Benutzerkonten und Rollen. */
class AdminUserApiTest extends ApiTestBase {

    @Autowired
    private AppUserRepository users;

    @Test
    void adminListsAllUsersOfTenant() throws Exception {
        mvc.perform(get("/api/admin/users").with(as("admin")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(6))
                .andExpect(jsonPath("$[0].passwordHash").doesNotExist());
    }

    @Test
    void createUserReturns201WithLocationAndNewUserCanLogIn() throws Exception {
        mvc.perform(post("/api/admin/users").with(as("admin"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(newUser("nina"))))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", org.hamcrest.Matchers.startsWith("/api/admin/users/")))
                .andExpect(jsonPath("$.username").value("nina"))
                .andExpect(jsonPath("$.role").value("EMPLOYEE"))
                .andExpect(jsonPath("$.active").value(true));

        mvc.perform(get("/api/auth/me").with(httpBasic("nina", "geheim123")))
                .andExpect(status().isOk());
    }

    @Test
    void duplicateUsernameReturns409() throws Exception {
        mvc.perform(post("/api/admin/users").with(as("admin"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(newUser("LEA"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.username").exists());
    }

    @Test
    void invalidInputReturns400WithFieldErrors() throws Exception {
        Map<String, Object> body = newUser("x");
        body.put("password", "kurz");
        body.put("email", "keine-mail");
        body.put("fullName", "");

        mvc.perform(post("/api/admin/users").with(as("admin"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(body)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Bitte Eingaben prüfen."))
                .andExpect(jsonPath("$.fieldErrors.username").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.fullName").exists());
    }

    @Test
    void projectLeadCannotCreateUsers() throws Exception {
        mvc.perform(post("/api/admin/users").with(as("lea"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(newUser("nina"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminChangesRoleAndDeactivatesUser() throws Exception {
        Long maxId = users.findByUsernameIgnoreCase("max").orElseThrow().getId();

        mvc.perform(put("/api/admin/users/" + maxId).with(as("admin"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("fullName", "Max Müller", "email", "max@example.org",
                                "role", "PROJECT_LEAD", "active", false))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("PROJECT_LEAD"))
                .andExpect(jsonPath("$.active").value(false));

        mvc.perform(get("/api/auth/me").with(as("max")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminCannotDeactivateOrDemoteHimself() throws Exception {
        Long adminId = users.findByUsernameIgnoreCase("admin").orElseThrow().getId();

        mvc.perform(put("/api/admin/users/" + adminId).with(as("admin"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("fullName", "Anna Admin", "email", "anna@example.org",
                                "role", "ADMIN", "active", false))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.active").exists());

        mvc.perform(put("/api/admin/users/" + adminId).with(as("admin"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("fullName", "Anna Admin", "email", "anna@example.org",
                                "role", "EMPLOYEE", "active", true))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.role").exists());
    }

    @Test
    void unknownUserReturns404() throws Exception {
        mvc.perform(put("/api/admin/users/99999").with(as("admin"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("fullName", "X", "email", "x@example.org",
                                "role", "EMPLOYEE", "active", true))))
                .andExpect(status().isNotFound());
    }

    @Test
    void everyLoggedInUserGetsActiveUsersForSelection() throws Exception {
        mvc.perform(get("/api/users").with(as("max")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(6));
    }

    private static Map<String, Object> newUser(String username) {
        Map<String, Object> body = new HashMap<>();
        body.put("username", username);
        body.put("password", "geheim123");
        body.put("fullName", "Nina Neu");
        body.put("email", "nina@example.org");
        body.put("role", "EMPLOYEE");
        return body;
    }
}
