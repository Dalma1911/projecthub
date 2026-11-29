package de.projecthub.web;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Auslieferung des React-Frontends: Bekannte und unbekannte Seiten bekommen die App,
 * API-Aufrufe und fehlende Dateien das JSON-Fehlerformat.
 */
class SpaRoutingTest extends ApiTestBase {

    /** Accept-Header, den ein Browser beim Aufruf einer Adresse mitschickt. */
    private static final String BROWSER_ACCEPT = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";

    @Test
    void knownPageDeliversTheApp() throws Exception {
        mvc.perform(get("/projects/1").header("Accept", BROWSER_ACCEPT))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
    }

    @Test
    void unknownPageDeliversTheAppWith404() throws Exception {
        mvc.perform(get("/gibtsnicht").header("Accept", BROWSER_ACCEPT))
                .andExpect(status().isNotFound())
                .andExpect(forwardedUrl("/index.html"));
        mvc.perform(get("/projects/1/gibtsnicht").header("Accept", BROWSER_ACCEPT))
                .andExpect(status().isNotFound())
                .andExpect(forwardedUrl("/index.html"));
    }

    @Test
    void unknownApiPathStaysJson() throws Exception {
        mvc.perform(get("/api/gibtsnicht").with(as("lea")).header("Accept", BROWSER_ACCEPT))
                .andExpect(status().isNotFound())
                .andExpect(forwardedUrl(null))
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void missingFileStaysJson() throws Exception {
        mvc.perform(get("/assets/fehlt.js").header("Accept", BROWSER_ACCEPT))
                .andExpect(status().isNotFound())
                .andExpect(forwardedUrl(null))
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void requestWithoutHtmlStaysJson() throws Exception {
        mvc.perform(get("/gibtsnicht").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(forwardedUrl(null))
                .andExpect(jsonPath("$.message").value("Nicht gefunden."));
    }
}
