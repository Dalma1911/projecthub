package de.projecthub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Einstiegspunkt der Anwendung. Startet den eingebetteten Webserver,
 * der die REST-API und das gebaute React-Frontend ausliefert.
 */
@SpringBootApplication
public class ProjectHubApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProjectHubApplication.class, args);
    }
}
