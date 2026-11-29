package de.projecthub.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import de.projecthub.web.dto.ApiError;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Liefert 401 und 403 als JSON im einheitlichen Fehlerformat.
 * Wichtig: 401 wird OHNE "WWW-Authenticate"-Header gesendet. Sonst öffnet der Browser
 * seinen eigenen Anmeldedialog, statt dass die React-Login-Seite die Meldung anzeigt.
 */
@Component
public class JsonSecurityHandlers implements AuthenticationEntryPoint, AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    public JsonSecurityHandlers(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         AuthenticationException exception) throws IOException {
        // Falsches Passwort und deaktiviertes Konto bekommen dieselbe Meldung.
        // So lässt sich von außen nicht erkennen, welche Konten existieren oder gesperrt sind.
        String message = (exception instanceof BadCredentialsException || exception instanceof DisabledException)
                ? "Anmeldung fehlgeschlagen. Benutzername oder Passwort ist falsch oder das Konto ist deaktiviert."
                : "Bitte melden Sie sich an.";
        write(response, HttpStatus.UNAUTHORIZED, message);
    }

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response,
                       AccessDeniedException exception) throws IOException {
        write(response, HttpStatus.FORBIDDEN, "Für diese Aktion fehlt die Berechtigung.");
    }

    private void write(HttpServletResponse response, HttpStatus status, String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        objectMapper.writeValue(response.getOutputStream(), ApiError.of(status, message));
    }
}
