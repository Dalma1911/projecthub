# ProjectHub

Webanwendung für das Projekt- und Aufgabenmanagement eines IT-Dienstleisters.
Projekte, Aufgaben und Mitarbeitende werden zentral verwaltet, statt wie bisher in mehreren Excel-Listen.
Zugriffe sind über Rollen abgesichert, die Datenhaltung ist für mehrere Mandanten vorbereitet.

Fallstudie im Modul „Programmierung von Web-Anwendungen“ (IU Internationale Hochschule).
Repository: <https://github.com/Dalma1911/projecthub>

```bash
git clone https://github.com/Dalma1911/projecthub.git
```

## Funktionen

| Bereich | Umfang |
|---|---|
| Anmeldung | Login und Logout, deaktivierte Konten werden abgewiesen |
| Benutzerverwaltung | Admin legt Konten an, vergibt Rollen, deaktiviert Konten |
| Projekte | Anlegen, Bearbeiten, Archivieren, Reaktivieren, Mitglieder zuordnen |
| Aufgaben | Anlegen, Bearbeiten, Status direkt in der Liste ändern, Filter nach Status, Suche |
| Fortschritt | Anteil erledigter Aufgaben als Balken in Übersicht und Detail, Kennzahlen und Hinweis auf überfällige Projekte |
| Rechte | Mitarbeitende sehen nur zugeordnete Projekte, Projektleitungen ihre eigenen, Admins alle des Mandanten |
| Bedienung | Rückmeldung nach jeder Aktion, Demo-Zugänge per Klick, Suche in Projekten und Benutzern, für Handy und Desktop |

## Technik

- **Backend:** Java 21, Spring Boot 3.5 (Spring MVC, Data JPA/Hibernate, Security, Bean Validation)
- **Datenbank:** H2 im Dateimodus (Standard), PostgreSQL über das Profil `postgres`
- **Frontend:** React 19, MUI 7, React Router, Vite
- **Tests:** JUnit 5, Mockito, AssertJ, MockMvc, `@DataJpaTest`, Vitest, React Testing Library

Architektur: React-SPA im Browser → REST/JSON → Spring Boot (Controller → Service → Repository) → Datenbank.
Die Sicherheit wird serverseitig auf drei Ebenen geprüft: URL-Regeln, `@PreAuthorize` und eine objektbezogene `AccessPolicy`.

## Starten

Voraussetzungen: **JDK 21** und **Node.js (LTS)**. Maven muss nicht installiert sein, der Maven Wrapper liegt im Repository.
Beim ersten Start lädt der Wrapper Maven und alle Bibliotheken herunter, das dauert einige Minuten.

Die Befehle beginnen im Hauptordner des Repositorys und sind für **Windows (PowerShell oder Eingabeaufforderung)** geschrieben.
Unter Linux, macOS oder in Git Bash steht `./mvnw` statt `.\mvnw.cmd` und `/` statt `\` in Pfaden.

### Variante A: ein Server (Abnahme)

```powershell
cd frontend
npm install
npm run build                # schreibt das Frontend nach backend/src/main/resources/static

cd ..\backend
.\mvnw.cmd spring-boot:run
```

Danach im Browser: <http://localhost:8080>

### Variante B: Entwicklung (zwei Terminals)

```powershell
# Terminal 1: API auf http://localhost:8080
cd backend
.\mvnw.cmd spring-boot:run

# Terminal 2: Oberfläche auf http://localhost:5173 (Vite leitet /api an das Backend weiter)
cd frontend
npm install
npm run dev
```

### PostgreSQL statt H2

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/projecthub"
$env:DB_USER = "projecthub"
$env:DB_PASSWORD = "..."
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=postgres"
```

Die Anführungszeichen um das `-D`-Argument sind in PowerShell nötig, sonst trennt PowerShell es am Punkt.
Unter Linux und macOS: `export DB_URL=… DB_USER=… DB_PASSWORD=…`, danach `./mvnw spring-boot:run -Dspring-boot.run.profiles=postgres`.

Die H2-Datenbank liegt in `backend/data/`. Zum Zurücksetzen auf die Demo-Daten den Ordner löschen und neu starten.

## Demo-Zugänge

Beim ersten Start werden erfundene Demo-Daten angelegt. Passwort für alle Konten: `demo1234`

| Benutzer | Rolle | Sieht |
|---|---|---|
| `admin` | Administration | alle Projekte, Benutzerverwaltung |
| `lea` | Projektleitung | Kundenportal (leitet), Website-Relaunch (archiviert) |
| `tom` | Projektleitung | ERP-Migration (leitet) |
| `max` | Mitarbeiter:in | nur Kundenportal (ERP-Projekt per URL → 403) |
| `sara` | Mitarbeiter:in | Kundenportal und ERP-Migration |
| `jonas` | Mitarbeiter:in | ERP-Migration |

## Tests

```powershell
cd backend
.\mvnw.cmd test              # 67 Tests: Unit, Persistenz, API mit Security, Auslieferung der Seiten

cd ..\frontend
npm test                     # 52 Tests: Logik, API-Client, Komponenten, Login
```

## REST-API (Kurzfassung)

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/auth/me` | Anmeldung prüfen |
| GET/POST/PUT | `/api/admin/users[/{id}]` | Benutzerverwaltung (nur Admin) |
| GET | `/api/users` | aktive Benutzer für Auswahllisten |
| GET/POST | `/api/projects` | sichtbare Projekte / Projekt anlegen |
| GET/PUT | `/api/projects/{id}` | Details / bearbeiten |
| POST | `/api/projects/{id}/archive`, `/restore` | archivieren / reaktivieren |
| PUT | `/api/projects/{id}/members` | Mitglieder setzen |
| GET/POST | `/api/projects/{id}/tasks` | Aufgaben lesen / anlegen |
| PUT | `/api/tasks/{id}` | Aufgabe bearbeiten |
| PATCH | `/api/tasks/{id}/status` | Status ändern |

Fehler kommen immer im selben JSON-Format (`status`, `message`, optional `fieldErrors`).

## Dokumentation
- [`docs/diagramme/`](docs/diagramme/): Komponenten-, Klassen-, ER-, Navigations- und Sequenzdiagramm sowie die Sicherheitsebenen (draw.io + PNG)
- [`docs/wireframes/`](docs/wireframes/): Entwürfe der Seiten (draw.io + PNG)
- [`docs/screenshots/`](docs/screenshots/): alle Seiten und Dialoge, Desktop und Handy

## Bekannte Grenzen

HTTP Basic ist nur mit HTTPS sicher. Das Schema wird per `ddl-auto=update` erzeugt (im Betrieb besser Flyway). Aufgaben können nicht gelöscht werden.
