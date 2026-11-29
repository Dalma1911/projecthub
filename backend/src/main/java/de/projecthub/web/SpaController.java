package de.projecthub.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Liefert für die Routen des React-Frontends die index.html aus.
 * Ohne diese Weiterleitung würde ein Neuladen von z. B. /projects/1 im Browser zu 404 führen,
 * weil es diese Datei auf dem Server nicht gibt. Das Routing übernimmt danach React Router.
 */
@Controller
public class SpaController {

    @GetMapping({"/login", "/projects", "/projects/{id}", "/admin/users"})
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}
