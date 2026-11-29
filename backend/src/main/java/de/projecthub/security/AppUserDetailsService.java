package de.projecthub.security;

import de.projecthub.repository.AppUserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lädt Benutzer für die Anmeldung aus der Datenbank.
 * Weil die API zustandslos ist, passiert das bei jeder Anfrage. Ein deaktiviertes Konto
 * ist dadurch sofort gesperrt und nicht erst nach Ablauf einer Session.
 */
@Service
public class AppUserDetailsService implements UserDetailsService {

    private final AppUserRepository users;

    public AppUserDetailsService(AppUserRepository users) {
        this.users = users;
    }

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) {
        return users.findByUsernameIgnoreCase(username)
                .map(CurrentUser::of)
                .orElseThrow(() -> new UsernameNotFoundException("Unbekannter Benutzer"));
    }
}
