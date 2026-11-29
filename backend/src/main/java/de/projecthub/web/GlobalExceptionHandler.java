package de.projecthub.web;

import de.projecthub.service.BusinessRuleException;
import de.projecthub.service.ConflictException;
import de.projecthub.service.ForbiddenException;
import de.projecthub.service.NotFoundException;
import de.projecthub.web.dto.ApiError;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Zentrale Fehlerbehandlung. Jede Ausnahme wird in das einheitliche JSON-Fehlerformat übersetzt.
 * Interne Details (Stacktrace, SQL) gehen nie an den Client, sondern nur ins Log.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /** Bean-Validation-Fehler aus @Valid: alle Feldfehler sammeln. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(e -> fieldErrors.putIfAbsent(e.getField(), e.getDefaultMessage()));
        return build(HttpStatus.BAD_REQUEST, "Bitte Eingaben prüfen.", fieldErrors);
    }

    @ExceptionHandler(BusinessRuleException.class)
    public ResponseEntity<ApiError> handleBusinessRule(BusinessRuleException ex) {
        return build(HttpStatus.BAD_REQUEST, ex.getMessage(), fieldMap(ex.getField(), ex.getMessage()));
    }

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ApiError> handleConflict(ConflictException ex) {
        return build(HttpStatus.CONFLICT, ex.getMessage(), fieldMap(ex.getField(), ex.getMessage()));
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ApiError> handleNotFound(NotFoundException ex) {
        return build(HttpStatus.NOT_FOUND, ex.getMessage(), Map.of());
    }

    /**
     * 403 aus @PreAuthorize. Ohne diesen Handler würde die Ausnahme im Catch-all unten landen
     * und als 500 enden.
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiError> handleAccessDenied(AccessDeniedException ex) {
        return build(HttpStatus.FORBIDDEN, "Für diese Aktion fehlt die Berechtigung.", Map.of());
    }

    /** 403 aus der AccessPolicy: Die Meldung aus dem Service nennt den konkreten Grund. */
    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ApiError> handleForbidden(ForbiddenException ex) {
        return build(HttpStatus.FORBIDDEN, ex.getMessage(), Map.of());
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ApiError> handleUnreadable(Exception ex) {
        return build(HttpStatus.BAD_REQUEST, "Die Anfrage ist ungültig.", Map.of());
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiError> handleMethod(HttpRequestMethodNotSupportedException ex) {
        return build(HttpStatus.METHOD_NOT_ALLOWED, "Diese Methode wird nicht unterstützt.", Map.of());
    }

    /**
     * Unbekannte Adresse. Ruft jemand im Browser eine Seite auf, die es nicht gibt (z. B. /gibtsnicht),
     * liefert der Server die React-App mit Status 404 aus. React Router zeigt dann die Seite
     * „Seite nicht gefunden“ statt einer JSON-Antwort. API-Aufrufe und fehlende Dateien
     * (z. B. /assets/fehlt.js) bekommen weiterhin das JSON-Fehlerformat.
     */
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiError> handleNoResource(NoResourceFoundException ex, HttpServletRequest request,
                                                     HttpServletResponse response) throws ServletException, IOException {
        if (isPageRequest(request)) {
            response.setStatus(HttpStatus.NOT_FOUND.value());
            request.getRequestDispatcher("/index.html").forward(request, response);
            // Die Antwort ist durch die Weiterleitung schon geschrieben
            return null;
        }
        return build(HttpStatus.NOT_FOUND, "Nicht gefunden.", Map.of());
    }

    /** Alles Unerwartete: ins Log schreiben, an den Client nur eine allgemeine Meldung. */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleUnexpected(Exception ex) {
        log.error("Unerwarteter Fehler", ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Ein interner Fehler ist aufgetreten.", Map.of());
    }

    /**
     * Seitenaufruf im Browser: GET, nicht unter /api, ohne Dateiendung im letzten Pfadteil
     * und mit HTML im Accept-Header (den schickt der Browser beim Aufruf einer Adresse mit).
     */
    private static boolean isPageRequest(HttpServletRequest request) {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        String lastSegment = path.substring(path.lastIndexOf('/') + 1);
        String accept = request.getHeader(HttpHeaders.ACCEPT);
        return HttpMethod.GET.matches(request.getMethod())
                && !path.equals("/api") && !path.startsWith("/api/")
                && !lastSegment.contains(".")
                && accept != null && accept.contains(MediaType.TEXT_HTML_VALUE);
    }

    private static Map<String, String> fieldMap(String field, String message) {
        return field == null ? Map.of() : Map.of(field, message);
    }

    private static ResponseEntity<ApiError> build(HttpStatus status, String message, Map<String, String> fieldErrors) {
        return ResponseEntity.status(status).body(ApiError.of(status, message, fieldErrors));
    }
}
