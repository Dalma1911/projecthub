package de.projecthub.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Sicherheitskonfiguration (Ebene 1 von 3: URL-Regeln).
 * Ebene 2 sind die @PreAuthorize-Annotationen an den Controllern (aktiviert über @EnableMethodSecurity),
 * Ebene 3 die objektbezogene Prüfung in der AccessPolicy.
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JsonSecurityHandlers handlers) throws Exception {
        http
                // CSRF-Schutz ist nicht nötig: Die API nutzt keine Session-Cookies, die Zugangsdaten
                // stehen in jedem Request explizit im Authorization-Header.
                .csrf(AbstractHttpConfigurer::disable)
                // Zustandslos: keine Server-Session, dadurch horizontal skalierbar
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/**").authenticated()
                        // Alles andere ist das ausgelieferte React-Frontend (statische Dateien)
                        .anyRequest().permitAll())
                .httpBasic(basic -> basic.authenticationEntryPoint(handlers))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(handlers)
                        .accessDeniedHandler(handlers))
                .formLogin(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable);
        return http.build();
    }

    /** Passwörter nur als BCrypt-Hash speichern. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
