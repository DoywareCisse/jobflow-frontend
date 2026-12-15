# JobflowFrontend

Abnahmeupdate15.12.2026: Nutzer bestätigt korrekte Funktion und genehmigt09.5.3 im implementierten Zahlungs-/Journalumfang. Keine zusätzlichen Tests bei dieser Markdown-Pflege; letzte tatsächliche Nachweise in context.md. Keine neue agentenseitige Live-/Geldtransfer-/Druckprüfung. Rücknahme-/Erstattungsbedienung bleibt der vorgeschlagene nächste Schritt09.5.4; kein automatischer Commit.

09.5.2 bleibt nach Postman-Abnahme genehmigt. **09.5.3 ist implementiert und am15.12.2026 vom Nutzer genehmigt:** Auf Rechnungsdetails Teil-/Restbetrag, ausdrückliche Zahlungsart, optionale Referenz, Bestätigung und paginiertes Zahlungsjournal. Erwartete Rechnungswerte werden automatisch übernommen; ungeklärte Befehle behalten ihren Körper/Schlüssel über Routewechsel, bestätigte Buchungen erhalten frische Rechnung/PDF. Nur ADMIN/MANAGER. Keine automatische Geldüberweisung; noch keine Rücknahme-/Erstattungsbuttons. Anleitung: Frontend docs/payment-ui.md. Aktuelle tatsächliche Testzahlen in context.md; Backend unverändert. Zusätzliche Illustrationen bleiben separat; kein automatischer Commit.

**Startkorrektur V21/V22 (14.12.2026):** Gemeldeter Flyway-Prüfsummenfehler ist im Code korrigiert: ursprüngliche V21 wiederhergestellt, nachträgliche Pflichtgrundprüfung in neue V22 verschoben. Kein repair oder Eingriff in die Schemahistorie. Der Nutzer hat anschließend die API-Abnahme durchgeführt und09.5.2 genehmigt; die konkrete Anwendungs-Migrationshistorie wurde vom Agenten nicht separat ausgelesen. PostgreSQL-Tests verwenden getrennt jobflow_test/jobflow_regression, bestehende public-Testhistorie bleibt erhalten. Aktueller Prüfstand in context.md.

**09.5.2 – Backend manuell abgenommen und genehmigt (14.12.2026):** Teilzahlungen, Zahlungsarten, internes Journal, Fehlbuchungsrücknahme und echte Erstattungen. Bei Preisreduzierung sinken Summe und Nettobezahlt gemeinsam; ursprüngliche Rechnung bleibt als Revision erhalten. Bei Auftragsstorno bleibt der Rest null. Nur ADMIN/MANAGER, keine automatischen Geldtransfers. V21 ist nur auf der Testdatenbank geprüft. Frontend zeigt Preisreduzierungen/PDFs, Zahlungsbedienung folgt separat. Abnahme: Backend docs/payment-acceptance.md und postman/JobFlow-09.5.2-payments.postman_collection.json. Aktuelle Testzahlen in context.md.

## 09.5.2 – Ursprüngliche Planung (durch aktuelle Implementierung ersetzt)

Nutzer verlangt Teilzahlungen, Rücknahme/Erstattung und Einzelbuchungen mit Zahlungsart. Konkreter Entwurf: Backend docs/payment-journal-plan.md. Noch nicht implementiert; Rollen, Methoden und Erstattungsregel sind inzwischen verbindlich geklärt (siehe aktueller Zahlungsstand oben). Originalbuchungen bleiben erhalten; keine automatischen Geldtransfers oder neuen Berechtigungen auf Verdacht. Bisher Dokumentations-/Planungsarbeit und erneute Ausgangsprüfung; keine neue Zahlungsimplementierung/Migration/Zahlung. Letzte Prüfnachweise in context.md.

## 09.5.1 – Zahlungs-Vertrag geprüft

Vorhanden: ADMIN/MANAGER können per PUT /api/invoices/{invoiceId} mit {"paid":true} den aktuellen Rest vollständig als bezahlt erfassen. Keine frei buchbare Teilzahlung, Zahlungsart-/Einzelzahlungsjournal oder Rückerstattung. Wichtig: aktuell kein erwarteter Betrag/Rechnungsstand im Request; vor UI Schutz gegen geänderte Summen abstimmen. ACCOUNTING besitzt keinen Zahlungs-Schreibzugriff. Aggregierte Teilstände sind darstellbar, belegen aber keine vorhandene Teilzahlungs-API.

Codeinspektion und gezielter vorhandener PostgreSQL-Testlauf43/43 erfolgreich; keine neue Funktion oder normale Datenbankmutation. Gesamtprüfstände445 Backend/1098 Frontend aus09.4.6 nicht komplett wiederholt. Details/Entscheidungen im Backend docs/payment-contract.md sowie beiden contexts. Nächste Umsetzung erst nach Festlegung von Voll-/Teilzahlung, Rollen und Bestätigungs-/Nebenläufigkeitsschutz.


**Kapitel09.4 abgeschlossen (14.12.2026):** Nutzer hat den erfolgreichen Integrationsnachweis09.4.6 freigegeben. Frühere offene Abschlussnotizen sind historisch. Letzter Prüfstand Frontend1098/TypeScript/Build und Backend445 erfolgreich; für diesen Dokumentationsnachtrag keine neuen Tests. Nach Nutzer-Commit als Nächstes09.5.1 Zahlungsanforderungen/Backend-Vertrag abstimmen, noch keine neue Zahlungsfunktion umgesetzt. Zusatzbilder bleiben separat.

## 09.4.6 – Integrationsabschluss technisch erfolgreich

Kompletter App-Testablauf für ADMIN und MANAGER ergänzt: atomare Aufnahme, frische Rechnung, Fertigmeldung, PDF80 mm/A6, Papier-Fallback, Abholung ohne Zahlungsänderung und keine alten PDF-Dateien nach Logout/Neuanmeldung. HTTP, PDF-Service und Viewer im App-Test simuliert; keine echte Nachricht/physischer Druck. Bestehende Featureabnahmen bleiben erhalten, finale Abschlussbestätigung offen. Prüfmatrix/Checkliste: Frontend docs/invoice-integration.md.

Erneut geprüft: Frontend1098/1098 Tests in40 Dateien, beide TypeScript-Prüfungen und Produktionsbuild; Backend clean test445/445 in34 Klassen, keine Fehler oder übersprungenen Tests. Vorhandene tatsächlich generierte Muster-/Stress-PDFs strukturell erneut geprüft, Layoutcode unverändert. Bekannte pako-Optimierungswarnung ohne Buildfehler. Keine normale Datenbankmutation, Migration, Staging oder Commit. Nach Bestätigung kann09.4 abgeschlossen werden; Zahlungsverwaltung gesondert abstimmen.


**Abnahme 14.12.2026:** Der Nutzer bestätigt den aktuellen Rechnungsumfang einschließlich Termin/Abholstatus, manueller digitaler Weitergabe und PDF-Belegen in80 mm/A6 mit „läuft perfekt“. 09.4.3–09.4.5 damit im implementierten Umfang abgenommen; ältere offene Abnahmehinweise sind historisch. Keine separate Zustellung/physische Druckausgabe durch den Agenten behauptet. Dokumentationsnachtrag ohne neue Tests; letzter Stand Frontend1096/TypeScript/Build und Backend445 erfolgreich. Zusatzbilder und ignorierte PDF-Muster bleiben separat; Commit durch Nutzer.

## 09.4.5 – Kleine PDF-Belege: 80 mm und A6

In Rechnungsdetails Format auswählen (80-mm-Bon oder A6), „PDF erstellen“, anschließend „PDF herunterladen“ oder „PDF als Datei teilen“. Echte lokal generierte PDFs mit eingebetteter Schrift und formatierten Leistungen/Summen/bezahlt/Rest/Termin/Ersteller, kein A4-Hintergrund. Gerät muss PDF-Dateifreigabe unterstützen; sonst herunterladen und selbst als Anhang versenden. E-Mail-/WhatsApp-/SMS-Direktlinks übergeben weiterhin Text.

Papier erst als Fallback: „PDF zum Drucken öffnen“ verwendet dieselbe Datei im PDF-Viewer, dort Kleinformat und 100 Prozent wählen. Unterstützung von A6/Sonderpapier am tatsächlichen Drucker prüfen; kein automatischer Druck oder behauptete Zustellung. Zwei synthetische Muster im ignorierten Frontend output/pdf; lange Belege werden umgebrochen. PDF-Libraries lazy, Noto-Sans-Fonts lokal mit Lizenz.

Implementiert, Nutzerabnahme offen. Frontend 1096/1096 Tests, beide TypeScript-Prüfungen/Produktionsbuild erfolgreich; Muster/Stress-PDFs tatsächlich erzeugt, gerendert und auf Text/Ränder/Seiten geprüft. Bekannte pako/CommonJS-Optimierungswarnung im lazy PDF-Bundle, kein Buildfehler. Backend für diesen Schritt unverändert, vorherige445 Tests nicht erneut ausgeführt. Kein realer Versand/Papierdruck, Datenbankmutation, Staging oder Commit. Ältere Aussagen zum rein textbasierten Teilen/HTML-Druck sind historische Stände.


## 09.4.4 – Digitaler Kundenbeleg zuerst

Rechnungsdetails bieten digitale Entwürfe für E-Mail/WhatsApp/SMS, native Geräte-Apps (z. B. Telegram, abhängig vom Gerät) sowie Text kopieren. Vorschau mit Leistungen/Mengen/Beträgen, bezahlt/Rest, Termin und gespeichertem Mitarbeiternamen „Erstellt von“. Nur bei bestätigtem Fertig-Status kann eine manuelle Abholbereit-Nachricht vorbereitet werden. Versand erfolgt bewusst in der Ziel-App; keine automatische Nachricht oder bestätigte Zustellung durch JobFlow.

Wenn digital nicht möglich: separate Option „Digital nicht möglich – Papierbeleg“, danach „Rechnung drucken“. Browserdruckdialog mit eigenem Kundenbeleg ohne Menü/Verwaltungsaktionen. Kein automatisch erzeugter PDF-Anhang, kein interner localhost-Link für den Kunden. Geräte-Apps/Drucker müssen vor Ort verfügbar sein; Text bleibt als Fallback kopierbar.

Implementiert, manuelle Abnahme offen. Frontend 1090/1090 Tests in 40 Dateien, TypeScript/Produktionsbuild erfolgreich. Backend für diesen Schritt unverändert; vorherige 445 Tests nicht erneut ausgeführt. Mock-Tests lösten keine echten Nachrichten/Druckaufträge aus; Drucklayout/Druckvorschau und Apps vor Ort noch manuell prüfen. Keine Provideranbindung, Datenbankmutation, Staging oder Commit durch den Agenten. Checkliste im aktuellen context.md. Frühere offene Scope-Fragen unten sind historische Stände.


**Kundenbeleg/Versand angefragt (14.12.2026):** Drucken, manuelles Teilen per Geräte-App/E-Mail und eine spätere Fertigmeldung sind angefragt; Inhalt und Reihenfolge werden gerade abgestimmt. Noch keine neue Funktion implementiert und kein Versanddienst eingerichtet. Interne localhost-/ADMIN-Links nicht als Kundenlinks ausgeben. App-/Druckdialogöffnung ist keine Versand-/Druckbestätigung. Vorschlag und offene Fragen im aktuellen context.md; keine neuen Tests für diesen Dokumentationsstand.

## 09.4.3 – Termin und Abholung

NORMAL zählt drei folgende Bearbeitungstage Montag bis Samstag; Sonntag wird übersprungen, Annahmetag zählt nicht mit, kein Feiertagskalender. EXPRESS unverändert. Bestehende gespeicherte Termine werden nicht pauschal neu berechnet. Frische Rechnungsantworten enthalten jetzt dueDate und assignmentStatus; Backend mit aktuellem Code starten. Detailansicht zeigt den Termin und Zahlungszeitpunkt als DD.MM.YYYY HH:mm.

Rechnung enthält getrennt Zahlung und Auftragsstatus. ADMIN/MANAGER können nach Bestätigung den bestehenden Ablauf In Bearbeitung -> Fertig -> Abgeholt bedienen. Vorhandener status-only PATCH auf die Auftrags-ID, keine Zahlung/Stornierung; erst frische GET-Bestätigung gilt als Erfolg. Bei ungewissem Ergebnis nur „Aktuellen Stand laden“, keine automatische Schreibwiederholung. Liste zeigt beide Zustände getrennt. Manuelle Abnahme und Prüfstand im aktuellen context.md; dies ändert echte Testauftragsstatus. Keine neue Migration oder normale Datenbankmutation durch den Agenten. Alte Hinweise zum rein lesenden Umfang/fehlendem dueDate sind historisch.


**09.4.2 abgenommen (14.12.2026):** Der Nutzer bestätigt Rechnungsliste/Paginierung/Navigation im implementierten Umfang. Ergänzend gemeldete fehlende Rechnungsinformationen sind noch zu konkretisieren; Kapitel 09.4 und vollständiger Rechnungsinhalt damit nicht abgeschlossen. Dokumentationsnachtrag ohne neue Tests; letzter Frontend-Stand 1047 Tests/TypeScript/Build erfolgreich, Backend vorherige 437 nicht erneut ausgeführt. Ältere offene Abnahmehinweise sind historische Stände.

## 09.4.2 – Rechnungsliste

ADMIN/MANAGER öffnen ältere Rechnungen über den Menüpunkt „Rechnungen“ (/invoices). Zehn nicht archivierte Rechnungen pro Seite, bestehende ID-Sortierung aufsteigend; Nummer, Datum, Kunde, Gesamt/Rest und Status sichtbar. Seitensteuerung mit URL-Parameter page; Rechnungsnummer öffnet aktuelle Details. „Zur Rechnungsliste“ erhält die ursprüngliche Seite über den validierten listPage-Parameter. Kein Schreibzugriff oder zusätzliche Suche/PDF-Funktion, Backend-Leserechte unverändert.

Implementiert, manuelle Nutzerabnahme offen; Checkliste im aktuellen context.md. Frontend 1047/1047 Tests in 39 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Backend vorherige 437 Tests nicht erneut ausgeführt; keine normale Datenbankmutation oder zusätzliche Live-Browserprüfung. Zusatzillustrationen weiterhin separat. Frühere Aussagen, es gebe keine Rechnungsliste, beschreiben den historischen Umfang von 09.4.1.


**09.4.1 abgenommen (13.12.2026):** Der Nutzer bestätigt den Rechnungslink, die funktionierende Detailansicht und Rücknavigation. Ältere offene Abnahmehinweise sind historisch. Dokumentationsnachtrag ohne neue Tests; letzter Frontend-Stand 1014 Tests sowie TypeScript/Build erfolgreich, Backend vorherige 437 nicht erneut ausgeführt. Weitere Rechnungsnavigation/PDF separat abstimmen; Zusatzbilder bleiben separat.

## 09.4.1 – Rechnung anzeigen

ADMIN/MANAGER können nach erfolgreicher Auftragsannahme über „Rechnung anzeigen“ die lazy Route /invoices/:id öffnen. Frischer GET /api/invoices/{id}, keine weitere Speicherung. Anzeige der Rechnungssnapshots/Positionen/Beträge mit eigenem Zahlungsstatus einschließlich Teilzahlung und Storno; bei Storno bedeutet Rest null nicht bezahlt. „Zur Auftragsannahme“ erhält die bestätigte Aufnahme innerhalb derselben Sitzung. Fehler-/Routen-/Sitzungswechsel sind abgesichert; Memory-only-Login bleibt erhalten. Backend-Leserechte unverändert, keine neue Rechnungsliste/Schreibaktionen/PDF.

Implementiert, manuelle Nutzerabnahme offen; Checkliste im aktuellen context.md. Frontend 1014/1014 Tests in 38 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Backend vorherige 437 Tests nicht erneut ausgeführt; keine normale Datenbankmutation oder neue Live-Browserprüfung. Ältere Planungsabschnitte unten sind historisch.


## 09.4.1 – Rechnungsdetail-Vertrag geprüft

GET /api/invoices/{id} existiert bereits und liefert Rechnungssnapshots, Positionen, Summen und Zahlungs-/Stornodaten. Interne Konten dürfen lesen; Kunden nur eigene Rechnungen. Navigationsvorschlag: „Rechnung anzeigen“ nach erfolgreicher Aufnahme führt zu /invoices/:id mit frischem GET, zunächst ADMIN/MANAGER im Frontend. Backend-Leserechte bleiben unverändert. Vorschlag zur Nutzerentscheidung, noch keine Seite implementiert; kein zusätzliches Menü, keine Schreibaktionen/PDF. Details und Fehler-/Sitzungsregeln im aktuellen context.md. Stornierung darf bei balance=0 nicht als bezahlt interpretiert werden; das Rechnungs-DTO enthält keinen Auftragstermin. Dokumentations-/Codeinspektion ohne neue Tests oder Datenbankänderung.


**Abnahme 13.12.2026:** Der Nutzer bestätigt die erfolgreiche Abschlussprüfung 09.3.4. Kapitel 09.3 – Auftragsannahme ist im vereinbarten Umfang abgeschlossen. Letzter Prüfstand: Frontend 977 Tests/TypeScript/Build, Backend 437 Tests erfolgreich; keine erneuten Tests für diesen Dokumentationsnachtrag. Historische offene Abnahmehinweise unten sind überholt. Nächster geplanter Schritt: 09.4 Rechnungsdetailansicht; Zusatzbilder bleiben separat.

## 09.3.4 – Integrationsabschluss (13.12.2026)

Technische Abschlussprüfung der Auftragsannahme mit drei zusätzlichen App-/Router-/Auth-Integrationstests: Bestandskunde mit EXPRESS/voll bezahlt, ungewisse Speicherung über Navigation mit identischer manueller Wiederholung und Logout/Neuanmeldung während eines laufenden Vorgangs. Frontend 977/977 Tests in 37 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Backend clean test erneut erfolgreich: 437 Tests in 33 Klassen, keine Fehler oder übersprungenen Tests, einschließlich PostgreSQL-Transaktions-/Parallelitätstests auf dedizierten Testdatenbanken. Kein gemeinsamer Live-Browser-Backend-End-to-End-Nachweis; Angular-HTTP ist simuliert. Keine neue Produktfunktion oder normale Datenbankmutation.

09.3.1–09.3.3 vom Nutzer abgenommen; abschließende Nutzerabnahme 09.3.4 offen. Prüfmatrix und kurze Checkliste: Frontend docs/intake-integration.md. Zusatzillustrationen und 09.4 Rechnungsdetails bleiben separate Schritte.


**Abnahme 13.12.2026:** Der Nutzer hat 09.3.3 – Auftragsannahme speichern nach erfolgreicher manueller Prüfung ausdrücklich genehmigt. Ältere offene Abnahmehinweise beschreiben den früheren Stand. Dokumentationsnachtrag ohne neue Tests; letzter Frontend-Stand 974/974 sowie TypeScript/Build erfolgreich. Zusätzliche Bildmotive bleiben separat vorbereitet und noch nicht in der App registriert. Commit erfolgt durch den Nutzer.

Zusatz vom 13.12.2026: 13 weitere Leistungsmotive als PNG unter Frontend public/images/jobs/new-motifs vorbereitet, einschließlich Wäsche pro Kilogramm und Waschen + Trocknen. Trocknen allein nutzt weiterhin DRYING. Vorschau/Prompts in der dortigen README; neue Motive sind noch nicht in der App-Bildauswahl registriert. Keine Preis-/Katalog-/Datenbankänderung, keine neuen Anwendungstests; Nutzerabnahme offen.

## Aktueller Stand: 09.3.3 – Speicherung der Auftragsannahme

Die Prüfansicht unter `/assignments/create` bietet ADMIN/MANAGER jetzt die ausdrückliche Bestätigung „Auftrag annehmen und Rechnung erstellen“. Diese Aktion schreibt tatsächlich: ein atomarer `POST /api/assignments` erstellt bzw. verwendet Kunde/Konto und erzeugt Auftrag/Rechnung samt gewählter vollständiger Zahlung. Keine separate Rechnungs- oder Kundenanlage aus dem Frontend.

Der bestätigte Body und ein UUID-Idempotency-Key bleiben für denselben Vorgang unverändert. Doppelklicks sind gesperrt. Bei unbekanntem Ausgang nur „Dieselbe Anfrage erneut prüfen“ verwenden; keine neue Aufnahme erzeugen, bis der Zustand geklärt ist. Keine automatischen Schreibwiederholungen. Der eine Vorgang bleibt während Angular-Seitenwechseln derselben Anmeldung erhalten, einschließlich laufender Anfrage. Logout/Reload löschen den Memory-only-Zustand; Abbruch beweist keinen Rollback.

Erfolg zeigt geprüfte Serverdaten mit Auftrags-/Kunden-ID, Rechnungsnummer, tatsächlichem Termin und Zahlungsbeträgen. Abweichende Serverpreise werden kenntlich gemacht. Erst danach erlaubt „Neue Auftragsannahme“ einen weiteren Vorgang. Die Bestätigung ist kein Ersatz für eine spätere aktuelle Rechnungsdetail-/PDF-Ansicht.

Implementiert, manuelle Nutzerabnahme offen. Frontend 974 Tests in 37 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Backend unverändert; frühere 437 Tests nicht erneut ausgeführt. Automatisierte HTTP-Tests simulieren den Transport; keine Live-Abnahme oder normale Datenbankmutation durch den Agenten. Den manuellen Abnahmeplan mit synthetischen Daten und die Sitzungseinschränkungen in `context.md` beachten. Ältere Abschnitte zu 09.3.1/09.3.2 beschreiben den damaligen Stand ohne Speicherung.


This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Project documentation

Read [context.md](context.md) for the current implementation, actual verification results, acceptance status, limitations, and next step. [AGENTS.md](AGENTS.md) defines collaboration and engineering rules. Backend instructions and context are in `../../jobflow-management-api/jobflow/`.

After changes and acceptance, maintain both projects' context and agent files and reconcile affected Markdown documentation. Keep changing test counts in the context files.

## Development server

To start a local development server, run:

```bash
ng serve --proxy-config proxy.conf.json
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

Start the backend on port 8080 before exercising API flows. Authentication is held in memory; browser reloads and new tabs require login again. Use the application's RouterLink navigation to retain the current session.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
npm test -- --watch=false
```

## Integration and security verification

`src/app/employee-workflow.integration.spec.ts` tests the real Angular application services and routes with simulated HTTP transport. Backend signed-JWT/PostgreSQL tests verify the server boundary. Neither suite alone is a live browser-to-backend test. The separately performed browser workflow and its scope are recorded in `context.md`.

Milestone 07.6.5 was accepted by the user on 2026-12-10. 07.7.1 server-side pagination is implemented and automatically verified; the user confirmed manual acceptance on 2026-12-10. 07.7.2 search is implemented; the user accepted it on 2026-12-10. 07.7.3 URL query state is implemented, automatically verified and accepted by the user on 2026-12-10. The user reported successful manual verification and accepted 07.7.4 and overall chapter 07.7 closure on 2026-12-10. Current test evidence and commit status remain in `context.md`.

The normal employee list excludes soft-archived rows. A database row count can therefore exceed the visible employee count; an INACTIVE employment status alone does not hide an unarchived employee.

Complete frontend verification also includes:

```powershell
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.app.json
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.spec.json
npm run build
```

There is currently no configured `ng e2e` target. Use synthetic data for browser checks; keep confirmation, self-archive protection, session boundaries, and last-ADMIN handling intact. Do not automatically retry writes or infer backend rollback from client cancellation.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Employee list pagination

Select 5, 10, 20 (default), 50 or 100 employees per page. Changing size returns to the first page; Previous/Next use server metadata. Refresh and retry retain the selected page and size. Superseded reads are cancelled. If archiving removes the selected final page, the list reloads the last available page. ADMIN uses administrative data; MANAGER/EMPLOYEE use basic data. Archived rows remain excluded. Search and pagination are synchronized with URL query parameters as described below.

## Employee search – 07.7.2

Restart the backend after this update: both paginated list endpoints now accept optional `q` together with `page` and `size`. Search matches substrings of first name, last name or stored phone; name matching is case-insensitive. Surrounding whitespace is trimmed, and `%`, `_`, `!` are literal text. The existing unpaginated search endpoint remains unchanged and is not used by this UI.

Typing waits 300 ms before the GET; changing the query immediately cancels obsolete work and hides old rows. A new query resets to the first page. Pagination, page size, refresh and retry retain the query. Clear search restores the complete list immediately. Counts come from the filtered server response. Administrative columns and role restrictions are preserved. No email/job title/status search or phone-format conversion is performed. The user accepted it on 2026-12-10; verification evidence is in `context.md`.

## Employee list URL state – 07.7.3

Example: `/employees?q=Diop&page=1&size=10` displays the second page of matching employees. `page` is zero-based; the UI displays one-based page numbers. Defaults (empty q, page 0, size 20) are omitted. Page must contain decimal digits in the Java int range; size must be 5/10/20/50/100. Invalid or duplicate managed parameters fall back independently to defaults and are replaced in the URL. Other query parameters and the fragment are retained.

The applied URL query drives HTTP requests. Search commits after 300 ms; committed searches, page/size changes and clearing add history entries. Back/forward restores the controls and data. Invalid URL normalization and unavailable-page correction replace history. Refresh/retry does not navigate. Obsolete reads and search timers are cancelled. Angular Router encodes query values.

For manual acceptance, stay within the logged-in app: search, change size/page, inspect the URL, and use browser back/forward. Reload and new tabs still require login because authentication is in memory; no login return-URL feature was added. Query values now appear in browser history. Detail/create return links were not extended to forward list filters; browser back restores the previous list URL. The user accepted 07.7.3 on 2026-12-10 and explicitly declined login return-URL navigation; interaction within the logged-in app is sufficient. Actual verification is recorded in `context.md`.

## Pagination and search integration – 07.7.4

The workflow suite covers the combined search → size → page → history → refresh journey for ADMIN, MANAGER and EMPLOYEE. It also checks empty results/clear, network and server errors with explicit retry, filtered-list 401/403 behavior, session cancellation, and edit/save → browser back → fresh filtered list data. These are Angular integration tests with simulated HTTP transport, not a live browser-to-backend test. Application and backend code did not change. Current counts and executed checks are in `context.md`.

The user reported successful manual verification and accepted this final step on 2026-12-10. In the logged-in app, search and change size/page, use browser back/forward, open an ADMIN edit screen and return with browser back, then try a missing term and clear it. Verify the restored filters, results, page and role-specific actions. At five or fewer matches, disabled page navigation at minimum size 5 is expected. Authentication remains memory-only and no login return-URL feature is planned. Chapter 07.7 is accepted and complete. Agree on 07.8 goals before starting new implementation.

## Customer management – 07.8.1

Use the **Kunden** navigation link in the logged-in app. The lazy `/customers` route and menu are available to ADMIN, MANAGER and EMPLOYEE through the existing guards and `ACCESS_POLICY.customers`. ACCOUNTING/CUSTOMER are excluded from this management list; customer self-service is a separate backend API.

GET `/api/customers?page=0&size=20` returns the existing paginated envelope. CustomerResponse matches `id`, `firstName`, `lastname` (lowercase n, as in the backend), `email`, `phone`, `address`. The table shows name, stored phone, email/address with null placeholders, and visible/total counts. Archived customers are excluded server-side. This step reads only the first 20 rows; page controls and search are deferred until after internal account management. No create/edit/archive controls yet.

Loading, empty/error states, refresh and explicit retry are supported. Session/identity/permission changes hide previous data and cancel obsolete reads; 401/403 retain the existing interceptor behavior. No authentication persistence or return-URL navigation was introduced.

The user confirmed the empty state with an empty customer database; full manual verification with customer data is outstanding. Further customer implementation is deferred in favor of internal employee accounts. Frontend component/service/route integration tests and backend signed-JWT/H2 contract tests cover the API boundary. The integration HTTP transport is simulated; no live browser check is claimed. Executed regression results remain in both `context.md` files.

## Current priority – internal employee accounts (2026-12-10)

The user moved internal account management ahead of further customer development. `/accounts` was an ADMIN-protected placeholder at the planning review; 08.1 now implements its read-only list (see below). Backend supports employee-account creation (EMPLOYEE/MANAGER only), account status updates and now the internal list GET; no individual account detail GET was added. Proposed sequence: safe internal read API/list, pagination/search, create employee account, manage status, integration/acceptance. This review does not implement those features. Role changes, password reset, archiving and customer phone permissions are separate scope decisions. Preserve the last enabled ADMIN and distinguish account state from employee employment/archive state.

Keep the existing customer implementation and tests. Its empty state was user-confirmed; populated-list manual acceptance remains open. Resume 07.8.2+ only after the internal work and explicit user instruction. Both contexts contain the detailed audit and plan. No new tests were run for this documentation-only planning update.

## Internal account list – 08.1

Restart the backend after this update to enable ADMIN-only GET `/api/accounts/employees?page=0&size=20`. Open **Konten** within the logged-in app. The read-only table shows account ID separately from employee ID, employee name, login phone, role, account status, employment/archive state and server-computed login eligibility. No credentials/session fields are returned. Customer and archived accounts are excluded; non-archived restricted accounts remain visible. Bootstrap accounts without employee associations show placeholders.

ACTIVE account status alone does not establish login eligibility; employee state also matters. The initial 08.1 view read the first 20 rows; 08.2 now provides server-side pagination and search as described below. No create/status/role/password/archive actions yet. Loading, empty/error states, explicit refresh/retry and session cleanup use the existing auth architecture. The user accepted 08.1 functionality and approved committing. A subsequent account-table formatting correction keeps headers and values on one line with horizontal scrolling; the user confirmed that correction and fully accepted 08.1 on 2026-12-10. Both contexts record the executed checks. Existing customer work remains preserved and deferred.

## Internal account pagination and search – 08.2

Restart the backend: GET `/api/accounts/employees` now accepts optional `q` with `page`/`size`. Search matches employee first/last name (case-insensitive) or stored login phone, including bootstrap phone matches. It trims surrounding whitespace and treats `%`, `_`, `!` literally. Only non-archived internal accounts are considered; restricted accounts remain visible. DTO and ADMIN authorization are unchanged.

Search waits 300 ms and immediately cancels obsolete work. New queries or page sizes reset page to 0; refresh/retry retain the filter. Sizes are 5/10/20/50/100. Back/forward restores q/page/size from the URL (zero-based page, one-based display). Invalid/duplicate values and unavailable pages are corrected with replacement history; defaults are omitted and unrelated parameters/fragments retained. The single-line, horizontally scrollable table remains intact.

The user confirmed correct manual behavior and accepted 08.2 on 2026-12-10. Acceptance covered search, size/page changes, history, missing terms, clearing and refresh within the logged-in app. Authentication remains memory-only, no login return-URL feature. This step adds no account mutation controls; creation follows in 08.3 when requested. Both contexts record actual verification evidence.

## Create an employee account – 08.3

Restart the backend, sign in as ADMIN and use **Konten → Mitarbeiterkonto anlegen** (`/accounts/create`). The new paginated GET `/api/accounts/employees/candidates` selects active, non-archived employees without any existing account, including archived accounts. Candidate pages contain at most 20 options; page changes/refresh clear the draft. Empty selection is valid when no employee qualifies.

The form posts only employeeId, EMPLOYEE/MANAGER role and the unchanged password to existing POST `/api/accounts/employees`. Login phone comes from the employee profile. Password: nonblank, 8–64 UTF-16 units, at most 72 UTF-8 bytes, exact confirmation. It is never trimmed and confirmation is not sent. Password fields clear immediately after submission and must be re-entered after failure. No automatic write retry. On uncertain errors check the list before creating again; cancellation does not imply server rollback.

After confirmed success, use the list link to load fresh data. Session changes and destroy clear drafts/cancel requests; old results are ignored. Creation remains ADMIN-only and cannot create ADMIN/ACCOUNTING/CUSTOMER accounts. No password reset, role change, status editing or archive feature was added. The user confirmed successful creation and accepted 08.3 on 2026-12-10. Use a synthetic employee without an account for further checks and never share credentials in chat. Both contexts contain actual test evidence. Customer work remains deferred.

## Compact list headings

Account headings: Konto-ID, Mitarbeiter, Login-Tel., Rolle, Konto, Beschäft., MA archiv., Login. Employee ID is retained in the DTO/name tooltip, not a separate account-list column. Employee headings use Tel., Pos. and Aktion alongside the remaining labels. Full header meanings remain available through title and aria-label. Values and authorization are unchanged; horizontal scrolling remains available. The user confirmed both tables and account creation and accepted 08.3 on 2026-12-10.

## Manage account status – 08.4

As ADMIN, click the current account status in its existing table cell. Choose ACTIVE/PENDING/BLOCKED/DISABLED and explicitly confirm or cancel. ACTIVE requires an active, unarchived employee; restricted statuses prevent login. Same-status submissions are blocked. No extra table column was added.

The service sends PUT `/api/accounts/{accountId}/status` with only `{status}` and accepts the existing empty success body. Confirmed foreign writes reload the same filtered page. If this read fails, the UI distinguishes the acknowledged write from the loading failure; retry repeats only the GET. No automatic write retries. Changing your own account warns first and logs out after success; last-ADMIN 409 preserves the current session. Existing 401/403 behavior, backend locking and token invalidation remain unchanged. Query/session changes and destroy cancel obsolete client work; this is not a rollback guarantee.

The user accepted 08.4 on 2026-12-10. For further checks use an expendable foreign test account: choose BLOCKED and cancel, then confirm BLOCKED and restore ACTIVE. Check the refreshed status/login flag and retained query/page. Do not restrict your normal ADMIN merely for testing. Own-session and last-ADMIN cases are automated. Previous target tokens remain revoked after reactivation. No role/password/archive controls were added. Actual checks are recorded in both contexts.

## Internal account integration and closure – 08.5

Verification now connects ADMIN login, candidate selection, EMPLOYEE/MANAGER creation, list search/page size, status confirmation/reload, logout and login as the created role. The Angular suite uses real services/router/auth/interceptor with simulated HTTP transport; PostgreSQL workflow tests independently use real password logins and signed JWTs. Tests cover revoked old tokens after reactivation, retained ADMIN access, stale candidates/conflicts and navigation during an unacknowledged creation. Application code is unchanged in this step; no new live browser check is claimed.

The user reported correct manual behavior and accepted 08.5 and chapter 08 closure on 2026-12-10. Use a synthetic account (reuse the existing test account if available), inspect search/history, cancel and confirm a foreign-account block, reactivate, then login anew as the test role and verify account administration is unavailable. Avoid restricting your normal ADMIN for testing. Never share credentials/tokens in chat. Counts and checks are in both contexts.

The agreed account scope is list/search/pagination, employee-account creation and status management. Role changes, password reset, account archiving and new ADMIN/ACCOUNTING provisioning are not completed features. Customer work remains deferred until a new instruction after acceptance.

## Historical intake-first requirements review (2026-12-10; superseded by 09.1 below)

Chapter 08 remains accepted and closed. The current priority supersedes older plans to immediately continue customer pagination or standalone customer creation. Preserve 07.8.1; only its empty state has user acceptance.

Existing POST `/api/assignments` atomically creates an assignment, invoice and, when needed, CUSTOMER account, with optional full payment. It requires an existing `customerId`: standalone POST `/api/customers` currently persists a customer separately. Therefore atomic creation of a new customer with their first invoice is still missing. Do not implement two frontend POSTs as a substitute or send another invoice POST after intake.

Proposed sequence: 09.1 specify/extend atomic backend intake with existing-or-new customer, rollback and idempotency coverage; 09.2 read catalogue; 09.3 intake form including minimal customer lookup; 09.4 confirmed invoice result; 09.5 assignment/status/payment; 09.6 customer login and owned views; 09.7 integration/acceptance. Resume broader 07.8.2 customer administration afterward. This is a proposal; no new implementation is authorized by this review.

Customer authentication already uses phone plus invoice number, without self-registration or customer passwords. Current intake writers are ADMIN/MANAGER with an active linked employee. Preserve account restrictions, authoritative server prices, invoice snapshots, ownership checks and database lock ordering. Extend actor-scoped UUID idempotency to cover new customer data. Agree on required fields, phone conflicts and compatibility of the standalone customer endpoint before implementation; do not delete existing customers.

Both contexts contain the detailed findings. This was a code/test-source review and documentation update only; no application tests rerun, browser check, data mutation or commit. Previous recorded test results remain the latest executed evidence.

## 09.1 atomic backend intake (2026-12-11; user acceptance pending)

POST `/api/assignments` now accepts exactly one of `customerId` or `newCustomer` (existing CustomerCreateDto fields: firstName, lastName, phone, optional email/address). All other order fields and the response including customerId and nested invoice remain compatible. New-customer intake requires a UUID `Idempotency-Key`; missing/invalid keys or invalid customer selection return 400. ADMIN/MANAGER must accept as their own active employee. PUT retains the existing-customer correction DTO.

Customer, account, assignment, invoice, optional full payment and stored idempotency result commit in one transaction or roll back together. Replaying the same actor/key/normalized request returns the original response; changed input returns 409. Existing-customer fingerprints remain compatible, including old clients without keys (which have no replay guarantee). Existing accounts are reused without reactivation. Legacy standalone customer creation remains available for compatibility; phone/email conflicts return 409 rather than merging people. Phone input remains nine local digits starting with 7.

Lock order for new intake: existing database idempotency stripe -> shared global phone reservation -> customer -> accepting employee -> new assignment/invoice. Reservations survive until commit/rollback. The employee is refreshed under the lock to prevent acceptance using stale ACTIVE state after concurrent deactivation. Database uniqueness/FKs remain authoritative. Translated pessimistic-lock/deadlock conflicts return 409 and roll back; no automatic retries or promise that all database deadlocks are impossible. Intake has a 30-second transaction timeout; the test-only PostgreSQL lock_timeout is not a production configuration change.

Validation: 341/341 baseline; 37 new PostgreSQL cases; 118/118 focused checks passed. Final clean full regression: **378/378 tests in 32 classes**, no failures, errors or skipped tests, including existing security/PostgreSQL concurrency suites. See both context files for detailed cases, actual results and the manual POST/replay/conflict checklist. A test SQL-column typo was corrected and its synthetic test fixtures recovered before clean successful runs. No normal database change or migration. Frontend code/navigation unchanged; its previous 712-test/TypeScript/build result was not rerun. The user will specify navigation later. This step is implemented, not manually accepted or committed; later chapter-09 work remains proposed.

## Postman acceptance files for 09.1 (2026-12-11)

Import [../../jobflow-management-api/jobflow/postman/JobFlow-09.1.postman_collection.json](../../jobflow-management-api/jobflow/postman/JobFlow-09.1.postman_collection.json) and [../../jobflow-management-api/jobflow/postman/JobFlow-09.1.local.postman_environment.json](../../jobflow-management-api/jobflow/postman/JobFlow-09.1.local.postman_environment.json). Select the environment and enter local baseUrl/staffLoginPhone/staffPassword. Follow the [German instructions](../../jobflow-management-api/jobflow/postman/README-de.md); send requests 01–15 individually in order and stop on unexpected failures. Requires an existing ADMIN/MANAGER with active employee linkage and a catalogue job.

The flow creates one synthetic customer/account and two assignments/invoices, verifies stable idempotent replay and expected 400/409 responses, then checks customer login/owned reads. Bodies/keys persist across resends; staff/customer tokens are separate. No automatic retries, cleanup, payments or catalogue/staff mutations. Empty credential/token exports only. Both JSON files and 28 scripts validated; 26 assertions passed in a local simulated workflow with no HTTP requests. This is not a real Postman acceptance. Application code/test baseline unchanged (backend 378/378, frontend previous 712/712 plus TypeScript/build); no application tests rerun or commit.

Postman empty-catalogue update (2026-12-11): collection now has 16 requests. As ADMIN, run 01 → 02 → optional 02a → 03 to create one synthetic piece job at 500 FCFA and capture jobId, then continue 04–15. Skip 02a when a job already exists. This non-idempotent catalogue POST has a local attempted-write guard; inspect GET /api/jobs after uncertain results instead of resending. MANAGER cannot create catalogue jobs. User-triggered flow adds one catalogue job if 02a is used. No live API call/database mutation or new application test run by the agent.

09.1 acceptance (2026-12-11): user confirmed successful manual Postman behavior. The agreed atomic-intake scope is accepted. No additional agent-observed live check or application test rerun for this documentation update; prior backend 378/378 and frontend 712/712 plus TypeScript/build results remain. User executes commits; 09.2 and its navigation are not implemented.

## Historical 09.2 catalogue preparation (superseded by navigation completion below)

Read-only JobService/JobList now render the unpaginated GET /api/jobs array, server prices in FCFA, piece/kg, loading/empty/error states and deliberate refresh. Session/permission changes hide stale content and cancel/discard pending responses. All internal roles ADMIN/MANAGER/EMPLOYEE/ACCOUNTING may read; backend GET /api/jobs and /api/jobs/{id} now include ACCOUNTING. Writes remain ADMIN-only; no create/edit/delete UI introduced.

The user reserves navigation: no route/menu has been added while the menu-versus-intake answer is pending. The component is not yet reachable in the application, and 09.2 is not complete or accepted. Complete navigation and integration checks after that decision. Frontend baseline 712; focused 54; full 743/743 in 31 files plus both TypeScript checks and production build passed. Backend baseline 378; targeted catalogue security 16/16; full regression: 389/389 Tests in 32 Klassen nach clean, keine Fehler oder übersprungenen Tests. No normal database mutation, migration, live browser check, manual acceptance or commit. Both contexts contain the current limitations and next step.

## 09.2 navigation completed and user-accepted (2026-12-11)

The user approved a dedicated **Leistungen** menu. It now opens lazy `/jobs` under the authenticated layout, guarded by ACCESS_POLICY.jobs for ADMIN/MANAGER/EMPLOYEE/ACCOUNTING. CUSTOMER/anonymous are denied before catalogue HTTP access. Menu visibility uses the same policy; active link is accessible. The read-only list displays the complete catalogue, piece/kg and FCFA server prices with explicit loading/empty/error/refresh states. No write UI, auth persistence or return-URL feature added.

Twelve real App/router/auth/interceptor/service integration cases (mock HTTP transport) and six layout cases cover role navigation, active links, Bearer GET requests, denied routes, 401/403, cancellation/logout, fresh loads on return and explicit retry. Focused 90/90 passed; final frontend verification: 761/761 Frontend-Tests in 32 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; lazy job-list-Chunk erzeugt. Backend code/tests unchanged since the previously successful 389/389 regression and not rerun in this navigation-only completion. Both contexts include the manual checklist. No new browser check, database change, migration or commit. 09.2 is implemented, not user-accepted yet; 09.3 awaits its own scope/navigation requirements.

09.2 acceptance (2026-12-11): user confirmed correct manual behavior and approved committing the read-only catalogue with its Leistungen menu. The agreed 09.2 scope is accepted; catalogue mutation UI is not part of it. This acceptance update changed documentation only; no new application tests or agent-observed browser/API checks. Last verified results: frontend 761/761, both TypeScript checks/production build successful; backend 389/389. User executes separate frontend/backend commits; 09.3 has not started.

## 09.3 requirements planning (2026-12-11; not implemented)

The user requested requirements and form/navigation agreement first. Existing API supports atomic existing-or-new customer intake with catalogue positions, own accepting employee, priority and optional full payment. Proposed flow: choose/search customer -> capture order/jobs -> review customer/items/provisional amounts/payment -> explicit atomic submit -> minimal confirmed result. No writes during drafting, no separate customer/invoice POST, and no blind write retries. Customer/quantity validation follows the backend; saved server prices remain authoritative. Full invoice UI/PDF/printing is later scope.

Three decisions remain open: dedicated intake menu versus dashboard action; one form with review versus separate steps; retain ADMIN/MANAGER writers versus explicitly extend EMPLOYEE. Catalogue read permissions do not imply intake write permission. Proposed 09.3.1–09.3.4 implementation slices and detailed acceptance targets are recorded in both contexts, not approved or started. No application tests rerun/API calls/data mutations/commit for this planning-only update. Last application evidence remains frontend 761/761 plus TypeScript/build and backend 389/389.

09.3 requirements approval update (2026-12-11): user approved the customer, priority/payment, review/confirmation and saved-result business-flow points (1/3/4/5). Point 2 now requires recognizable pictures beside each catalogue activity to simplify selection. Suggested visual cards retain activity name/description/unit/price and a fallback when no image exists. Current job entity/DTO/frontend model have no image field and no matching assets were found. Illustration/photo/symbol style, source/mapping and previous entry/form/role decisions remain open; no image/upload API or completed implementation is implied. Both contexts contain the detailed updated requirements. Documentation only, no application tests/API calls/data changes or commit.

09.3 illustration decision (2026-12-11): the user chose consistent, easily recognizable illustrations for every activity. Use a coherent visual style alongside readable activity names/unit/prices and a neutral missing-image fallback. The earlier illustration/photo/symbol choice is resolved; concrete asset production/mapping/storage and separate intake entry/form/role decisions remain open. Documentation only; no images generated, implementation, application tests rerun, API calls or data changes.

## 09.3.1 intake draft with illustrations (2026-12-11; user acceptance pending)

User-approved Auftragsannahme menu opens lazy /assignments/create for ADMIN/MANAGER with their own employee identity. Draft supports new customer fields or explicit paginated/debounced existing-customer lookup, order title/description, illustrated job cards, one row per job, editable piece/kg quantities and removal. Dirty navigation prompts preserve user control; session loss/logout cancels and clears drafts without a trap. **No intake/customer/account/invoice writes or save action in this step.** Priority/payment/review and atomic submission are later slices.

V20 adds jobs.illustration_key with GENERAL default and an allowed-key constraint. Existing business fields/data are preserved; no automatic name matching or catalogue import. ADMIN may assign illustrationKey through existing job POST/PUT, keeping required business fields unchanged; old PUT clients preserve the key. All 34 fixed keys have local optimized WebP images (roughly 1.06 MB total), alt text and safe neutral/error fallbacks, reused in catalogue and intake. See frontend public/images/jobs/README.md for final image_gen prompts and suggested mapping to the supplied activity sheet. Its business header/prices/taxes/extra-service rules were not imported. Existing normal jobs remain GENERAL until assigned; Postman optional new-shirt job now sends SHIRT.

Checks: frontend baseline 761; targeted 179; full **859/859 in 35 files**, both TypeScript checks and production build passed, including all 34 image files. Backend baseline 389; targeted 53; final full regression: 426/426 Tests in 33 Klassen nach clean erfolgreich, keine Fehler oder übersprungenen Tests. V20 applied only on dedicated test databases, not the normal application. No actual browser/user acceptance or commit. Both contexts contain a manual checklist; start current backend/frontend, verify draft entry/customer selection/images/quantities and navigation/logout, confirm that no records are created. 09.3.2 follows only after user acceptance/new instruction.

## ADMIN illustration assignment (2026-12-11; acceptance pending)

Leistungen now offers ADMIN-only **Bild zuordnen** with a local preview, motif selector, explicit save/cancel and navigation/session protection. PATCH `/api/jobs/{id}/illustration` sends only `{"illustrationKey":"SHIRT"}` and locks the job row; business fields cannot be overwritten by stale image-selection DTOs. Backend roles and enum/ID validation are authoritative. Acknowledgement must match ID/key, then the list reloads via GET. Uncertain writes are not automatically retried; client cancellation cannot establish rollback. Intake still never saves orders in 09.3.1.

Postman collection: backend `postman/JobFlow-illustration-assignment.postman_collection.json`; use local baseUrl/staffToken, deliberately selected jobId and jobIllustrationKey. Four requests verify ADMIN, inspect catalogue, patch the key and read it back. SHIRT=shirt, TROUSERS=trousers, BAZIN=bazin, GENERAL=neutral. Existing PUT stays compatible; PATCH is recommended for image-only edits.

Validation: frontend 883/883 in 35 files, both TypeScript checks/build; backend clean regression 437/437 in 33 classes, no failures/errors/skips. No extra migration after V20, normal DB mutation, new image generation, live browser acceptance or commit. Both contexts and Postman guide contain the manual checklist. User acceptance remains open.

## 09.3.1 user acceptance (2026-12-12)

The user confirmed correct manual behavior and accepted 09.3.1, including the unsaved intake form/customer search/illustrated positions, stable illustration keys/V20 and ADMIN-only App/Postman image assignment. Earlier acceptance-pending notes describe the prior state. No frontend order/customer/account/invoice persistence is implied complete. Documentation-only acceptance update; no new test run or agent-observed live check/database mutation. Last executed evidence remains frontend 883/883 plus both TypeScript checks/build and backend 437/437. User runs separate frontend/backend commits; 09.3.2 is the proposed next requested scope.

## 09.3.2 validation and review without saving (user-accepted 2026-12-12)

Auftragsannahme now validates the current customer/order/catalogue/quantities, offers NORMAL/EXPRESS and a default-off full-payment checkbox, then opens **Angaben prüfen**. Back preserves edits. There is no save action or customer/order/invoice/account/payment write. Review is invalidated by draft/session changes; logout is never trapped. Dates are provisional client-calendar estimates (NORMAL +3 calendar days, EXPRESS today), and server prices remain authoritative.

Price preview uses exact BigInt cents and quantity thousandths, HALF_UP per line before summing, then HALF_UP 50% EXPRESS surcharge. Existing 9,999,999,999.99 FCFA limits are enforced; invalid/overflow data blocks review. Payment selection only changes draft paid/balance amounts. No new taxes, discounts, delivery rules or partial payments. Full requirements and manual checklist are in both contexts.

Validation: baseline 883 frontend; focused 95; full **933/933 in 36 files**, both TypeScript checks and build successful. Backend code unchanged; previous 437-test result not rerun. No database change/migration, live browser check, user acceptance, staging or commit. Previously staged frontend 09.3.1 changes were preserved; 09.3.2 remains unstaged. 09.3.3 submission is not implemented.

09.3.2 acceptance (2026-12-12): user confirmed correct manual behavior and approved commits. Validation, exact price preview, priority/full-payment draft choice and review are accepted; no order/customer/invoice/payment persistence is implemented. This is a documentation-only acceptance update, no test rerun or agent-observed live check. Last executed evidence: frontend 933/933 plus TypeScript/build, backend previous 437/437. Frontend's staged 09.3.1 must be committed before staging 09.3.2 to preserve separate steps; backend needs a documentation commit only. User executes commits; 09.3.3 requires a new instruction.

Housekeeping (2026-12-12): removed only the user-identified accidental untracked file with a trailing dot from the frontend root; verified absence. No application changes, tests, staging or commit.

Hinweis zur Rechnungsnavigation (13.12.2026): „Rechnung anzeigen“ steht ausschließlich in der gespeicherten Erfolgsanzeige direkt über „Neuen Auftrag aufnehmen“. Nach Start einer neuen Aufnahme oder nach Verlust der Memory-only-Sitzung ist diese Bestätigung nicht mehr vorhanden. Es gibt im bisherigen Umfang noch keine separate Rechnungsliste für ältere Rechnungen. Bei der lesenden Live-Prüfung war nur ein leerer, ungespeicherter Entwurf sichtbar; kein neuer Datensatz angelegt und kein Linkfehler der Erfolgsanzeige nachgewiesen.

Prüfstand 09.4.3 (14.12.2026): Frontend 1062/1062 in 39 Dateien, beide TypeScript-Prüfungen und Produktionsbuild; Backend clean test 445/445 in 34 Klassen, keine Fehler oder übersprungenen Tests. Manuelle Nutzerabnahme offen; keine normale Datenbankmutation/Migration oder Commit durch den Agenten.
