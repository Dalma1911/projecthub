package de.projecthub.web;

import de.projecthub.repository.AppUserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** US-07: Anmelden und Abmelden. Prüft die Authentifizierung über die echte Filterkette. */
class AuthApiTest extends ApiTestBase {

    @Autowired
    private AppUserRepository users;

    @Test
    void withoutLoginReturns401AsJsonWithoutBrowserDialog() throws Exception {
        mvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().doesNotExist("WWW-Authenticate"))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void correctCredentialsReturnOwnUser() throws Exception {
        mvc.perform(get("/api/auth/me").with(as("lea")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("lea"))
                .andExpect(jsonPath("$.fullName").value("Lea Lehmann"))
                .andExpect(jsonPath("$.role").value("PROJECT_LEAD"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void wrongPasswordReturns401() throws Exception {
        mvc.perform(get("/api/auth/me").with(httpBasic("lea", "falsch123")))
                .andExpect(status().isUnauthorized())
                .andExpect(header().doesNotExist("WWW-Authenticate"));
    }

    @Test
    void unknownUserReturns401() throws Exception {
        mvc.perform(get("/api/auth/me").with(httpBasic("niemand", "demo1234")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void deactivatedAccountCannotLogIn() throws Exception {
        users.findByUsernameIgnoreCase("max").orElseThrow().setActive(false);
        users.flush();

        mvc.perform(get("/api/auth/me").with(as("max")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminEndpointsAreForbiddenForOtherRoles() throws Exception {
        mvc.perform(get("/api/admin/users").with(as("lea")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
        mvc.perform(get("/api/admin/users").with(as("max")))
                .andExpect(status().isForbidden());
    }
}
