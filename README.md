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


## Gesamtumsetzung implementiert (15.12.2026)

Aufträge, Kundenprofile/Telefonanträge, ADMIN-Katalogpflege, Kundenportal, Archiv/Restore, Zahlungskorrekturen und Kiosk sind integriert.5-Minuten-Sperre mit30-Sekunden-Warnung; manuelle digitale Fertigmeldungen. Backend neu starten für V23/V24 und neu anmelden; keine Flyway-Reparatur. Vollständige automatische Regression/TypeScript/Build erfolgreich, Ergebnisse und Grenzen in context.md. Manuelle Gesamtfreigabe steht aus: [Gesamtabnahme](docs/app-completion.md). Kein automatischer Commit oder Versanddienst.


## Linkgestaltung – Designschritt1

Gemeinsame Linkstile stehen in src/styles/links.scss, geladen über src/styles.scss. Normale Text-/Tabellenlinks sind unterstrichen; Links in .toolbar, .actions, .page-links und weiteren Aktionsleisten erhalten eine einheitliche Navigationsfläche. Für einzelne Seitensprünge .page-link verwenden, zusammengehörige Links in .page-links gruppieren. Native Anker/RouterLink beibehalten, keine Navigation durch klickbare div-Elemente ersetzen. Tastaturfokus und Umbruch langer Texte bleiben sichtbar. Das Seitenmenü gruppiert Arbeitsbereich, Stammdaten und Verwaltung nach vorhandenen Rollen. Manuelle Designfreigabe offen; nächste Gestaltungsbereiche separat besprechen.


Katalog-Designkorrektur15.12.2026: „Bild zuordnen“ ist eine kleine sekundäre Aktion unter dem Leistungsnamen rechts neben der Illustration. Name/Bild dürfen nicht überlagert werden; normale Dokumentanordnung statt absolut positioniertem Overlay. Bestehende ADMIN- und Speichersperren bleiben bestehen. Manuelle Designfreigabe offen.


Katalog-Designschritt15.12.2026: Die Bildzuordnung wurde vom Nutzer akzeptiert. Die ID-Spalte enthält nun nur IDs; der Bearbeiten-Link steht in einer kompakten Aktionsspalte am rechten Tabellenende, sichtbar ausschließlich für ADMIN. Diese neue Platzierung wartet auf manuelle Abnahme.


Bearbeiten-Link15.12.2026: rechte Aktionsspalte vom Nutzer akzeptiert. Neue kompakte Linkgestaltung mit dekorativem Stift, feiner hellblauer Kontur/Fläche und sichtbar unterstrichenem Text; Hover und Tastaturfokus bleiben erkennbar. Nativer RouterLink und ADMIN-Rollenprüfung unverändert. Optische Abnahme offen.


Tabellengestaltung15.12.2026: Bearbeiten-Linkoptik vom Nutzer akzeptiert. Aktueller Schritt richtet zunächst den Leistungskatalog aus: ID/Leistung/Beschreibung links, Einheit mittig, Preis/Aktion rechts; Überschriften und Werte stimmen überein. Ruhigere Zeilenabstände, dezente Zeilentrennung und lesbare Beschreibungsumbrüche. Akzeptierte Aktionen bleiben an ihrer Position; mobile Mindestbreite nicht erhöht. Manuelle Abnahme offen.


Tabellen15.12.2026: Kataloggestaltung vom Nutzer akzeptiert und auf Mitarbeiter/Konten/Kunden übertragen. Gemeinsame Stile in `src/app/shared/styles/_list-table.scss` werden einmal über src/styles.scss geladen; nur die drei Verzeichnistabellen wählen sie über directory-table/directory-table-wrapper ausdrücklich aus. Doppelte lokale Tabellenregeln sind entfernt. ID/Person/Kontaktdaten links, Status/Ja-Nein mittig, Mitarbeiteraktion rechts; Telefonnummern bleiben ungebrochen, längere Freitexte dürfen umbrechen. Native Tabellen, Rollen und Aktionen bleiben erhalten. Drei neue Tabellenansichten warten auf optische Abnahme.


Tabellenreferenz: Alle Anwendungstabellen verwenden die Leistungstabelle als Designvorlage. Zentrale Abstände/Kopfzeilen/Zeilenfarben und kompakte Bearbeiten-Links; manuelle Gesamtabnahme offen.


Bildzuordnungseditor: kompakte88px Vorschau neben Motivauswahl, kleine Speichern-/Abbrechen-Aktionen direkt darunter; mobil einspaltig. Keine Backend-/APIänderung. Optische Abnahme offen, aktuelle Prüfungen in context.md.


Bildauswahl: sichtbare Motiv-Beschriftung entfällt, zugänglicher Name bleibt. Kompaktes blaues Auswahlfeld und gleich große kleine Schaltflächen „Speichern“/„Abbrechen“. Optische Abnahme offen; Prüfstand in context.md, keine Backendänderung.


Bildeditor-Anordnung: Bild oberhalb der Auswahl. Gemeinsamer14rem-Block (maximal Containerbreite), Select und Bild100%, zwei gleich breite Schaltflächen mit .5rem Abstand; linke/rechte Außenkanten bündig. Optische Abnahme offen, Prüfstand in context.md.


Katalogformular: bestätigter Zweispaltenentwurf umgesetzt, Leistungsdaten getrennt von Illustration,120px Vorschau, Preis/Einheit zusammen und getrennte Abbrechen-/Speichern-Leiste. Mobil einspaltig. Eigene catalogue-editor.html/.scss; Fachlogik unverändert. Manuelle optische Abnahme offen; Prüfstand in context.md.


Logo: Nutzeroriginal „Ma Foote Ci“ unter public/images/brand/ma-foote-ci.jpeg. Auf allen Webansichten über gemeinsamen Anwendungskopf bzw. Mitarbeiterlogin/Kundenzugang/Kiosk sichtbar, proportional und lokal geladen. PDF-Generator unverändert. Optische Abnahme offen; Prüfstand in context.md.


Logo-Vergleich: Aktuell wird ma-foote-ci-v1.jpeg (Original1254x1254) auf allen Webansichten getestet. Vorige ma-foote-ci.jpeg bleibt erhalten. Kein Zuschnitt/keine Bildbearbeitung; proportionale Darstellung. Auswahl und optische Abnahme offen, Prüfstand in context.md.


Logo v1 wird auf allen Webansichten über die gemeinsame site-logo-Klasse rund dargestellt (border-radius:50%). Originaldatei unverändert. Prüfstand in context.md, optische Abnahme offen.


Auftragsübersicht: Suchfeld mit eingebettetem Suchsymbol rechts oben, kurze Aktion „Neuer Auftrag“; Statusfilter und Aktualisierungssymbol am Tabellenkopf. Gestaltete Auftrags-/Rechnungslinks und dezente vollständig lesbare Rechnungsnummer, getrennte Pagination. Native Suche/URL-Filter und Rollen unverändert. Optische Abnahme offen; Prüfstand in context.md.


Loginüberschrift: „Login“ in Dunkelblau statt JobFlow/Mitarbeiter-Login. Rundes Logo und Anmeldung unverändert. Kundenzugang vom Mitarbeiterkiosk zu entfernen ist bisher nur Gestaltungsvorschlag; Link bleibt bis zur Entscheidung erhalten. Prüfstand in context.md.


Login-Layout: bestätigte einheitliche Schriftfamilie,24px halbfette Überschrift,14px halbfette Feldlabels, gleich breite Felder und dunkelblauer Anmelden-Knopf über Formularbreite. Kundenzugangslink getrennt unten in der Karte; Login-/Kiosklogik unverändert. Prüfstand in context.md, optische Abnahme offen.


Mitarbeiter-Kiosk: nach5 Minuten Inaktivität Logo-Ruhebildschirm; Berührung/Klick oder Tastaturaktivierung öffnet Mitarbeiterlogin. Auch unbenutzter Mitarbeiterlogin kehrt nach5 Minuten zurück. Keine Kundeneinstiege auf Kiosk/Mitarbeiterlogin. Kunden verwenden separat /customer/login; öffentliche Domain und Kunden-QR erst mit realer Bereitstellung. Prüfstand in context.md, manuelle Abnahme offen.


Aktuelle Logoauswahl: format_conservative → ma-foote-ci-conservative.jpeg für Anwendungskopf und beide Logins; format_complet → ma-foote-ci-complet.jpeg ausschließlich für Ruhebildschirm. Beide Originaldateien1254x1254, runde Darstellung und bisheriger Kioskablauf erhalten. Prüfstand in context.md, optische Abnahme offen.


Auftragsannahme: Kunde/Leistungen/Abschluss, kleine Bilder und lokale Leistungssuche, ausgewählte Positionen als Tabelle, Stück-Plus/Minus bzw. kg-Dezimalfeld. Seitliche vorläufige Zusammenfassung, schmal untereinander vor Auftrag prüfen; bestehender Prüf-/Speichervertrag unverändert. Kopf zeigt nur Logo ohne JobFlow-Schriftzug. Prüfstand in context.md, optische Abnahme offen.


Rechnungsdetail: bestätigter Aufbau mit Kunden-/Zahlungsübersicht, Leistungstabelle, Auftragsfortschritt, Zahlungskarte und getrennten PDF-/Digital-/Papierbereichen. Seltene Aktionen unter Weitere Aktionen; Rollen, Bestätigungen, Journal/Idempotenz und PDF-Sperren unverändert. Zusammenfassungsbutton navigiert nur zum Zahlungsbereich. Prüfstand in context.md, manuelle Abnahme offen.


Rechnungsliste: Suchsymbol, serverseitiger Zahlungsfilter, Aktualisierung am Tabellenkopf, vollständig lesbare Nummer mit Datum und kompakte Öffnen-Aktion. q/payment/page bleiben bei Detailrückkehr erhalten. Backend unterstützt optional payment=OPEN/PARTIAL/PAID/CANCELLED vor Count/Pagination; Storno und0/0-Rechnungen korrekt getrennt. Keine Migration, Zahlungsbuchung oder automatische Bereitstellung. Backend nach Aktualisierung neu starten. Prüfstand in context.md, optische Abnahme offen.

### Auftragsdetail – Gestaltung

Die Auftragsdetailseite bündelt Kunde/Abholung, bebilderte Leistungen mit gespeicherten Preisen, Fortschritt und Rechnungslink. „Status ändern“ öffnet den bestätigten Statusablauf auf der Rechnung. Korrektur und administrative Archivierung sind aufklappbar; Berechtigungen und Bestätigungen bleiben erhalten. Manuell prüfen: schmale Ansicht, Statusnavigation, Korrektur öffnen/speichern/Abbruch und rollenabhängige Aktionen.

### Kundendetail – Gestaltung

Kundendaten und Telefonnummer stehen in getrennten Karten, auf schmalen Bildschirmen untereinander. Telefonänderungen erscheinen als Tabelle mit deutschen Statusbezeichnungen und Datum DD.MM.YYYY; Freigabe/Ablehnung bleiben berechtigten Mitarbeitern vorbehalten. ADMIN-Archivaktionen sind aufklappbar. Der separate Kundenzugang zeigt Mein Profil ohne Mitarbeiteraktionen. Manuell prüfen: Profil speichern/Bestätigung abbrechen, Telefonantrag, Entscheideraktionen, schmale Ansicht und Kundenselbstprofil.

### Dashboard – Übersicht nach dem Login

Die Startseite zeigt rollenabhängige Schnellzugriffe und Statuskarten mit Links zur gefilterten Auftragsliste. Auftragszahlen werden über das Aktualisieren-Symbol bewusst geladen; — bedeutet nicht geladen/aktuell nicht verfügbar, 0 ein bestätigtes leeres Ergebnis. Kunden erhalten ausschließlich Links zu eigenen Aufträgen und ihrem Profil. Manuell prüfen: Neuer Auftrag für berechtigte Rollen, Aktualisierung/Statuslinks, schmale Ansicht und Kundeneinstieg.

### Kundenverwaltung – kompakte Liste

Suche rechts oben über das Suchsymbol oder Enter. Tabellenkopf bündelt Anzahl, Kundenarchiv und Aktualisieren. Vier Spalten gruppieren ID, Name/Adresse, Telefon/E-Mail und den Bearbeiten-Link zum Kundenprofil. Seitennavigation steht unter der Tabelle; Telefonnummern bleiben ungebrochen. Kunden werden weiterhin bei der ersten Auftragsannahme angelegt. Manuell prüfen: Suchsymbol/Enter, Blättern und Aktualisierung mit Suchbegriff, leeres Ergebnis zurücksetzen, Profil-Link und schmales Fenster.

### Archiv – Darstellung und Verlauf

Bereichsauswahl und Aktualisieren stehen im Kartenkopf. Die Tabelle zeigt Datensatz/ID, Archivierungsdatum mit Uhrzeit und Person sowie kompakte Aktionen. Verlauf öffnet eine eigene schließbare Karte mit Ereignistabelle und Seitennavigation; Datum DD.MM.YYYY HH:mm. Wiederherstellen bleibt ADMIN mit Bestätigung und anschließender Zustandsprüfung vorbehalten. Manuell prüfen: Bereichswechsel, leerer Bereich, Verlauf öffnen/schließen/blättern, ADMIN-Wiederherstellung mit Testdaten sowie Mitarbeiter-Lesezugriff nur auf Kundenarchiv.

### Mitarbeiter bearbeiten – Gestaltung

Persönliche Angaben, Kontaktdaten und Beruf sind im Profilformular gruppiert. Beschäftigungsstatus steht in eigener Karte, Archivierung unter Weitere Aktionen; beide außerhalb der Profilspeicherung. Bestehende Bestätigungen, Sperren bei ungespeicherten Änderungen, Selbstarchivierungsschutz und Eigenbearbeitungs-Hinweis bleiben erhalten. Manuell prüfen: Felder/Validierung, Speichern/Abbrechen, Statusbestätigung, Archivbereich öffnen/Bestätigung abbrechen sowie schmales Fenster.

### Mitarbeiterkonto anlegen – Gestaltung

Zwei Karten trennen Mitarbeiterauswahl und Zugang/Berechtigung. Aktualisieren als Symbol, Auswahlseite im Kartenfuß, deutsche Rollenbezeichnungen und mobil gestapelte Passwortfelder. Zusätzliche Passwortregeln sind aufklappbar; Passwortleerung nach Absenden bleibt erhalten. Erfolg zeigt Zuordnung, Login-Telefon und Rolle mit Kontenlistenlink. Manuell prüfen: Auswahl/Seitenwechsel, Rollen, Passwortfehler, Anlage mit Testmitarbeiter, Erfolg/Abbrechen und schmales Fenster.

### Kontoberechtigungen – Gestaltung

Kontoübersicht und zusätzliche Kundentelefonfreigabe stehen in eigenen Karten. Erteilt/Nicht erteilt bezeichnet die Zusatzberechtigung; bei ADMIN wird das bereits durch die Rolle bestehende Recht erklärt. Weitere Aktionen bündelt Kontenarchiv/Archivierung und zeigt beim eigenen Konto den Archivierungsschutz. Rückmeldungen/erneute Zustandsprüfung stehen beim betroffenen Vorgang. Manuell prüfen: Erteilen/Entziehen mit Bestätigung, Eigenkonto-Hinweis, Archivierungsabbruch und schmales Fenster.

### Mitarbeiter anlegen – Gestaltung

Die Anlage verwendet dieselben Gruppen und Feldabstände wie die Bearbeitung: Persönliche Angaben, Kontaktdaten und Beruf. Formularaktionen sind kompakt rechts unten; mobil stehen Felder untereinander. Benutzerkontoanlage bleibt separat und wird vor sowie nach Speicherung erläutert. Manuell prüfen: Pflichtfelder/Telefon/E-Mail, erfolgreiche Anlage mit Testdaten, Abbrechen, Erfolgsrückkehr und schmales Fenster.

### Kontenverwaltung – kompakte Liste

Live-Suche steht rechts oben, Konto anlegen als kurze Hauptaktion. Fünf Spalten gruppieren Mitarbeiter/Telefon/Beschäftigung, Rolle, Kontostatus und Login-Möglichkeit sowie Status-/Rechteaktionen. Archivierte Mitarbeiter sind ausdrücklich markiert. Seitengröße/Aktualisieren stehen am Tabellenkopf; Statusänderung bleibt ein bestätigter separater Vorgang. Deutsche Statusbezeichnungen ändern keine API-Werte. Manuell prüfen: Suche/Zurücksetzen, Seitengröße/Pagination, Rechte-Link, Statusbestätigung/Abbruch, Eigenkonto-/Aktivierungssperrhinweise und schmales Fenster.

### Mitarbeiterverwaltung – kompakte Liste

Live-Suche rechts oben, administrative Anlageaktion darunter; Anzahl/Seitengröße/Aktualisieren im Tabellenkopf. Administrative Ansicht gruppiert Beruf unter Namen und E-Mail mit Telefon; allgemeine Ansicht zeigt weiterhin nur ID, Name und Telefon. Bearbeiten folgt der Katalogvorlage, Seitennavigation steht im Fuß. Manuell prüfen: ADMIN-/allgemeine Ansicht, Live-Suche/Zurücksetzen, Seiten/Seitengröße/Aktualisieren, Bearbeiten und schmales Fenster.

### Kundenbereich – Meine Aufträge

Eigene Aufträge erscheinen als responsive Karten mit passender Abholinformation, Gesamt/Bezahlt/Rest und kurzem Rechnung-öffnen-Link. Fertige Aufträge heißen Abholbereit; abgeholte/stornierte Aufträge zeigen keine laufende Abholprognose. Stornorest ist ausdrücklich markiert. Mein Profil steht im Kopf, Aktualisieren oberhalb der Karten, Seitennavigation darunter. Manuell mit Kundenkonto prüfen: eigene Aufträge/Status, Rechnung/Profil, Aktualisierung/Seitenwechsel und Smartphoneansicht.

### Navigation und Sitzungskopf

Dunkelblaue Symbolnavigation mit sichtbaren Texten und aktiver Seite; Kopf mit Original-Logo, Benutzername, Rollenkennzeichnung und getrennten Symbolaktionen für Sperren/Abmelden. Beide Logins ergänzen das Anmelden-Symbol. Mobil Menüknopf öffnen/schließen, Escape und erfolgreiche Navigation schließen das Menü mit Fokusführung. Bestehende Rollen-/Sitzungsregeln und Warnung bleiben. Manuell prüfen: Desktop/Smartphone, Menü/Tastatur, erlaubte Navigation, Rollenanzeige, Sperren/Logout/Anmelden und Warnung. Anschließend folgt die geplante Internationalisierung FR/EN/DE/Wolof; noch nicht Teil dieses Designabschnitts.

Das Logo im Anwendungskopf führt zur Startseite: intern zur Übersicht, für Kunden zu Meine Aufträge.

### Internationalisierung – erste Etappe

Französisch ist die Standardsprache. Die Auswahl Français / English / Deutsch / Wolof steht im Kopfbereich, auf beiden Logins und am Ruhebildschirm; ein validierter Sprachcode wird lokal gemerkt. Erste umgestellte Bereiche: Navigation/Rollen/Sitzungswarnung, Anmeldung, Kiosk und Dashboard. Weitere Fachseiten/Belege bleiben vorerst Deutsch. Wolof zeigt bis zur gemeinsamen Wortlautprüfung französische Ersatztexte mit Hinweis. Bericht und Antwortliste: Frontend docs/wolof-review.md und docs/wolof-review.csv; Plan: docs/internationalization.md. Keine Änderung an Backendverträgen oder Authentifizierung, nur Sprachpräferenz wird gespeichert.

### Internationalisierung – Verwaltung, Flaggen und f

Mitarbeiter-, Konten- und Kundenverwaltung einschließlich Profile/Berechtigungen/Bestätigungen sind jetzt FR/EN/DE-übersetzt. API-Daten, Rollenwerte und Zugangsschutz bleiben erhalten. Die native Sprachauswahl zeigt kompakte lokale Flaggen, geöffnet zusätzlich Sprachnamen (FR Frankreich, EN Großbritannien, DE Deutschland, WO Senegal). Währung sichtbar nur f, auch in Kundenkopien/PDF; technischer Vertrag FCFA und Beträge unverändert. Wolof weiterhin französischer Ersatz bis gemeinsamer Prüfung; Bericht/CSV um Verwaltung erweitert. Noch offen: übrige Fachseiten-/Nachrichten-/Belegübersetzungen. Manuell prüfen: Sprachen in Verwaltungsseiten, Feldregeln, Bestätigungsabbruch, Suche/Seiten/Drafts erhalten, Flaggen per Tastatur/Smartphone, f auf Rechnung/PDF.

## Catalogue and intake internationalization – 2026-12-16

FR/EN/DE now cover service list/create/edit/image selection and full intake/edit/review/submission feedback. Stored service/customer data and raw API enums are preserved; locale-aware exact cent display retains f and contract FCFA. Switching languages preserves drafts and uncertain frozen requests; explicit retry reuses the same body/key. New drafts get a localized initial title; existing titles never change on switching. Native flag picker is compact on login and matches lock/logout sizing in the header. Wolof remains explicit French fallback; the review CSV contains602 keys. Automatic frontend verification:1324 tests/49 files, both TypeScript projects and production build; only existing pako warning. Manual wording/layout acceptance pending; backend unchanged. See frontend docs/internationalization.md and docs/wolof-review.md.

## Order/invoice localization – 2026-12-16

FR/EN/DE now cover internal order/invoice lists/details, order correction/status/cancellation, payment entry/journal/reversal/refund and receipt delivery. Complete local confirmations and known errors translate at render boundaries; stored business data, raw enums, calculations and frozen writes are preserved. Lazy document catalogs load before guarded routes. Customer drafts/subjects and small PDFs/print use the selected language; PDF operations capture language and stale-language files/results are discarded, with no automatic regeneration or sending. Shared receipt host has its own language tag. Catalogue refresh is an accessible icon matching the list actions. Wolof remains French fallback;897 keys are awaiting review. Verified1330 tests/49 files, both TypeScript projects, production build and six in-memory multi-page receipt checks across FR/EN/DE and80mm/A6; only existing pako warning. Manual acceptance pending; backend unchanged. Remaining portal/archive wording is a subsequent slice.

## Portal/archive localization and employee read-only access – 2026-12-16

Customer order overview, own invoice and archive/history/restore wording now use FR/EN/DE, with French fallback for pending Wolof. Switching preserves pages, selection, pending reads and uncertain-write blocks; stored names/data and canonical API values stay unchanged. The archive area select matches the requested URL. Own invoice text uses the existing localized receipt presentation. Shared typed key order reduces duplicated catalog identifiers; no translation provider.

EMPLOYEE is read-only, superseding older phone-permission delegation to that role. Profile save/phone request/decision handlers and UI are blocked, and customer links say Open. Backend separates customer GET from writes, retains additional method guards and ignores/rejects legacy employee phone authorities. New grants to EMPLOYEE are rejected; old flags can be explicitly revoked. ADMIN/MANAGER customer management and CUSTOMER-owned self-service remain allowed. Restart the backend and sign in again to review the corrected behavior. No migration or normal database update is needed. Frontend1337 tests/49 files, both TypeScript projects and production build pass; existing pako warning only. Backend regression passes511 tests with no failures/errors/skips, including isolated PostgreSQL concurrency and H2 tests; manual review remains pending.

## Acceptance – 2026-12-16

The user confirmed portal/archive localization and normal-employee read-only behavior. This supersedes earlier pending acceptance notes for that slice. Proposed next step: shared FR/EN/DE wording/accessibility/responsive consistency review, followed by user-approved Wolof terms from the existing review report. No further implementation authorized yet. Documentation-only update; actual previous verification remains recorded in both contexts. No staging or commit.

## Bearbeitbare Wolof-Liste

Für die erste Wortlautprüfung steht Wolof_Erste_30_Begriffe.xlsx unter outputs/01a25a19-1b91-79a3-9567-420b6fc4370f im gemeinsamen Projektverzeichnis bereit. Im Blatt Wolof eintragen nur die gelbe Spalte E2:E31 ergänzen, als .xlsx speichern und zur Prüfung zurückgeben. Nummern behalten; technische Zuordnung im Frontend unter docs/wolof-first-30-map.json.30 echte Ausgangsbegriffe, keine vorgegebenen Wolof-Übersetzungen und keine automatische Aktivierung. Die vollständige CSV bleibt als technische Referenz bestehen.

## Manual whole-app acceptance and employee notifications – 2026-12-17

Wolof is paused. Use the new frontend docs/manual-app-acceptance.md, starting with Block1; all manual result fields are initially open. Finance follows explicit whole-app acceptance and still needs detailed rules/roles.

EMPLOYEE may read and prepare customer text drafts/copy/share, including a ready notification only for COMPLETED noncancelled work. Employee PDF controls are absent and PDF handlers/service reject calls before resources/rendering, with session rechecks after async work. Existing ADMIN/MANAGER/ACCOUNTING documents and CUSTOMER-owned PDFs remain available. No new backend write permission or automatic sending. PDFs are generated locally, so this correction changes frontend authorization rather than a server PDF endpoint. Frontend1352 tests/50 files, both TypeScript projects and production build pass; only existing pako warning. Backend unchanged/not rerun (last511 successful tests). No manual browser/provider/print result claimed, no normal DB mutation or commit.

## Manual acceptance progress – 2026-12-17

User passed Block1: ordinary employees can read and inform customers, with PDF blocked. Block2 (login/logout/kiosk/session timeout and reload) is now being checked. All Block2 results and overall acceptance remain open. See frontend docs/manual-app-acceptance.md. Documentation-only update; no application checks repeated or commit performed.

## Existing-order administration – 2026-12-17

MANAGER may create/intake and read orders; only ADMIN may edit/save existing content, progress status, cancel or archive an order/invoice pair. Frontend separates assignmentIntake from assignmentManagement and separates financial payment access from status/cancellation. Backend enforces the order rule through HTTP and service authorization; archive/restore controllers explicitly require ADMIN. ADMIN editing an OPEN order created by another employee preserves the original acceptor/customer. Existing business immutability, money and archive constraints remain. Other previously authorized customer/payment/document rights are unchanged by this order-role correction.

Manual Block2 is paused after the user’s B2-02 report. R-A-01..04 in frontend docs/manual-app-acceptance.md compare both roles against the same OPEN order. Restart backend, refresh frontend and sign in again before retesting. No manual pass is inferred from automated results. Frontend1354 tests/50 files, app/spec TypeScript and production build pass; backend final count is recorded in context.md. No normal DB mutation, migration edit or commit.


## Manual acceptance update – 2026-12-17

Nutzer bestätigt Block 2 bestanden und die Rollen-Nachprüfung: ADMIN kann den offenen Auftrag ändern/speichern; MANAGER kann Aufträge nur erstellen/lesen. Block 3 (Mitarbeiter, Konten und Berechtigungen) ist der nächste manuelle Schritt und noch offen. Separater Kundenlogin lokal: http://localhost:4200/customer/login (vorher abmelden oder separates privates Browserfenster). Block 1 und 2 akzeptiert; Gesamtabnahme, Finanz und Wolof bleiben offen. Keine neuen Anwendungstests bei dieser reinen Dokumentationspflege; letzter Stand 1354 Frontend-Tests, TypeScript/Build und 513 Backend-Tests erfolgreich. Kein Staging/Commit.


### Customer-login retest – 2026-12-17

Open http://localhost:4200/customer/login directly in a private window after refreshing the frontend. Initial navigation no longer triggers the root employee-login redirect; route guards remain active. Use the local customer phone (without +221) and a valid invoice number belonging to that customer. Backend unchanged. User retest pending.


Customer login update 2026-12-17: direct-link/sign-in retest passed by user. Customer form now uses the staff-login visual style with shared SCSS, retaining phone/invoice authentication; no staff-login link on this customer page. Visual acceptance pending; no backend change.


Acceptance update 2026-12-17: customer-login appearance and functionality accepted by user. Next manual check is B3-01: ADMIN creates a test employee, then the employee account. Block3 and overall acceptance remain open. Documentation-only update.


Manual acceptance 2026-12-17: B3-01 passed by user (employee/account creation, login and read/notify-only employee rights). Next: B3-02 BLOCKED/DISABLED login denial and ACTIVE login restoration; pending. Overall acceptance remains open.


Manual acceptance 2026-12-17: B3-02 account-status/login checks passed by user. Next B3-03: self-archive and last-enabled-admin safeguards, pending. With multiple enabled admins, leave last-admin scenario untested or use an isolated test environment rather than disabling all other administrators for setup.


Manual acceptance 2026-12-17: B3-03 user-accepted (self-archive and last-enabled-admin protection). Next B3-04 manager phone permission grant/revoke and employee denial; pending. Use test customers; approval changes customer login phone and revokes old customer sessions.


Manual acceptance 2026-12-17: B3-04 passed by user. B3-05 administrative route restrictions pending. Full URL loads require login because auth is in memory; this alone does not verify role authorization.


Manual acceptance 2026-12-17: B3-05 and Block3 passed by user. Manager order intake remains intentionally available; no additional employee/accounting write rights. Next B4-01 catalogue creation as ADMIN, pending. Overall acceptance remains open.


Manual acceptance 2026-12-17: B4-01 passed by user. Verified catalogue creation/edit saves now return to /jobs. Failed/uncertain writes retain the editor and verification workflow. B4-02 illustration-only change is next and pending.


Manual acceptance 2026-12-17: B4-02 and verified-save return to catalogue passed by user. Next B4-03 list search/pagination/refresh, pending.


Manual acceptance 2026-12-18: B4-03 existing functions passed by user. Catalogue has no search field; customer search requires Enter or magnifier submit, not live typing. These UX improvements remain open. Next B4-04 customer-profile changes, pending.


Acceptance update: B4-04 explicitly passed by user. B4-05 phone-request rejection/approval lifecycle next, pending. Catalogue search and automatic customer search remain unimplemented improvements.


Search/login update 2026-12-18: catalogue name/description filter and customer automatic search after300ms implemented (Enter/magnifier retained). Manual acceptance pending. Customer login HTTP429 displays rate-limit feedback; wait15 minutes without attempts, then test approved new local phone with valid invoice once. B4-05 remains open. Backend logic unchanged;26 customer lifecycle tests passed;1358 frontend tests and TypeScript/build passed.


Acceptance update: user passed catalogue/live customer search and B4-05 new-phone login after waiting. Block4 complete. Next B5-01 intake validation; Block5 and overall acceptance remain open. No new tests or commit.


Acceptance update: B5-01 passed by user; Block4 including new-phone customer login reconfirmed. Next B5-02 NORMAL unpaid intake preview2500 f; final submission reserved for B5-04. No new tests or commit.


Acceptance update: B5-02 preview passed by user; draft open. B5-03 edit/back/language-switch preservation next; restore original2500 f unpaid draft before B5-04. No new tests or commit.


Acceptance update: B5-03 passed by user. B5-04 final confirmation of2500 f unpaid NORMAL draft and single customer/account/order/invoice creation next, pending. Do not create another command if result is uncertain; inspect saved state first.


Acceptance update: B5-04 passed by user (single creation, correct amounts, unpaid). Next B5-05 existing-customer/account reuse, pending; retain original2500 f unpaid invoice for Block6.


Acceptance update: B5-05 passed by user. Next B5-06 separate EXPRESS preview:2500 f base +1250 f surcharge =3750 f unpaid. Preserve original NORMAL invoice for Block6; Block5 still pending.


Acceptance update: B5-06 and Block5 passed by user. Next B6-01 simulated600 f CASH payment on original2500 f NORMAL unpaid invoice; expect600 f paid and1900 f balance, one journal entry. Block6 pending.


Acceptance update: B6-01 passed by user. Next B6-02 additional400 f WAVE on same2500 f invoice:1000 f paid,1500 f balance, two journal payments. Pending; no new tests or commit.


Acceptance update: B6-02 passed by user. Next B6-03 reverse400 f WAVE test erroneous booking (not a refund), expect600 f paid/1900 f balance and immutable original plus separate reversal. Pending.


Payment acceptance note: after a verified payment, choose Further payment preparation to acknowledge the result before reversal/refund inspection. This action does not book another payment. Uncertain results must be resolved first. B6-03 disabled-button report pending user retest.


Acceptance update: B6-03 passed by user. Next B6-04 simulated100 f refund with reason against original600 f CASH payment; active invoice total2400 f, net paid500 f, balance1900 f. Pending; no real money movement asserted.


Acceptance update: B6-04 passed by user. Next B6-05 remaining1900 f via Orange Money on same test invoice; expect2400 f paid/0 f balance, paid status and DD.MM.YYYY HH:mm timestamp. Pending; simulated payment only.


Acceptance update: B6-05 passed by user (2400 f paid, zero balance). B6-06 invalid-input checks on separate unpaid invoice pending; paid fixture retained. Journal button design improvement raised by user, proposal pending.


Payment journal design: B6-06 passed by user. Journal now precedes entry forms with refresh icon and dedicated correction-action column. Error/uncertain/success messages are visually differentiated. Choose Ergebnis schließen (translated) to acknowledge verified results before further actions; previous Weitere Zahlung vorbereiten wording superseded. Payment semantics unchanged; visual review pending.


Acceptance update: payment-journal design and highlighted errors passed by user. Next B6-07 two-view stale-payment confirmation rejection, pending; sign in separately in each view (auth in memory), use unpaid test invoice and preserve paid original.


Acceptance update: B6-07 and Block6 passed by user. Next B7-01 ADMIN-only order progress, payment amounts unchanged. Centered app-themed confirmation dialog requested; currently native confirms remain, design implementation pending.


## App confirmation dialogs

Former window.confirm prompts now use centered app-themed modal dialogs with translated controls, keyboard/Escape cancellation and focus restoration. Risky actions use a red confirmation button. Actions await explicit confirmation and recheck session/current context; cancellation does not send writes. Route-discard prompts are asynchronous. Browser close/reload beforeunload warning remains browser-controlled. See frontend docs/confirmation-dialogs.md.1368 frontend tests passed; backend unchanged. Visual acceptance and B7-01 pending.


Acceptance update: centered app confirmations and B7-01 passed by user. Next B7-02 separate OPEN1000 f order,600 f paid, cancel as ADMIN; expect cancelled/600 f paid/0 f balance without automatic refund. Pending.


Acceptance update: B7-02 passed by user. Next B7-03 simulated600 f CASH refund on same cancelled invoice; expect net paid0 f/balance0 f, cancelled state retained, new payments blocked, immutable original plus refund. Pending.


Acceptance update: B7-03 passed by user. Next B7-04 PDF formats80-mm receipt and A6, verify regular invoice amounts/lines/dates/actor and readable small format. Pending; no employee PDF access.


Acceptance update: B7-04 PDF formats/content passed by user. B7-05 stale PDF after language/invoice change next, pending. Previously downloaded files cannot be remotely updated; prepared app download/share actions must disappear until explicit regeneration.


Acceptance update: B7-05 passed by user. Next B7-06 text and PDF sharing separately; cancel drafts/share dialog without claiming delivery. Device support varies; download/manual attachment fallback available. Pending.


Acceptance update: B7-06 passed by user. Next B7-07 deliberate paper fallback, small PDF print preview and actual-size100% settings. Physical printing depends on supported paper/printer and must be distinguished from preview. Pending.


Acceptance update: B7-07 and Block7 app checks passed by user. Physical printing remains untested. Next B8-01 separate customer login and own-data-only portal, pending.


Acceptance update: B8-01 passed by user. Next B8-02 controlled cross-customer invoice GET comparison using same CUSTOMER token, never ADMIN. Own200, foreign403/404 without data, own200 again; pending. Login redirect after browser reload alone does not prove ownership enforcement.


Acceptance update: B8-02 passed by user. Next B8-03 own customer profile edit and pending phone request, old phone remains until authorized approval. Pending; no new tests or commit.


Acceptance update: B8-03 passed by user. Next B8-04 ADMIN paired assignment/invoice archive-history-restore on cancelled/refunded fixture, verify same IDs and retained journal; active unpaid fixture must reject archival. Pending.


Acceptance update: B8-04 passed by user. Next B8-05 EMPLOYEE customer-archive read-only and ADMIN-only archive areas blocked. Authenticated API comparison avoids mistaking reload login redirect for role enforcement. Pending.


Acceptance update: B8-05 passed by user after role clarification. Next B8-06 ADMIN archive type=jobs matches selection/data; language switch preserves selected history and page without restoration. Pending.


Acceptance update: B8-06 and Block8 passed by user. Next B9-01 FR/EN/DE wording, stored language, dates and lowercase f; reload requires login but keeps language. Block9/overall pending; physical printing untested.


Acceptance update: B9-01 passed by user. Next B9-02 Wolof choice shows translation-pending notice and French fallback, not completed Wolof wording. Pending.


Acceptance update: B9-02 passed by user. Next B9-03 narrow-layout and keyboard accessibility, including table scrolling and visible/trapped modal focus with Escape cancellation. Pending.


Acceptance update: B9-03 passed by user. Next B9-04 language-switch preservation of draft and uncertain-command lock, no automatic writes. Controlled separate test fixture only; if not reproduced mark uncertain-case untested. Pending.


## Functional app acceptance completed – 2026-12-18

User passed manual Blocks1–9 including language changes during an uncertain write. See frontend docs/manual-app-acceptance.md. Earlier pending acceptance notes are superseded. Physical print was not tested; Wolof is French fallback pending wording approval. Expected uncertainty warnings do not prove the last test command resolved: inspect/replay only the identical command/key deliberately after reconnecting before fresh intake. Next: specify finance requirements; no finance implementation yet. Documentation-only closure, no new tests or commit.


## Finanzmodul – Planung

[Plan und Status](docs/finance-plan.md): Anforderungen und Schritte10.1–10.8 sind ein Entwurf, noch keine Umsetzung/Fachfreigabe. Vorhandenes Zahlungsjournal wiederverwenden; Ausgaben, wiederkehrende Kosten und Gehälter schrittweise ergänzen. Zahlungssaldo und Gewinn getrennt definieren. Rollen/Gehaltsmodell/Periodenregeln offen. Keine bestehenden Rechte durch diesen Plan erweitert.


Finance planning decisions: ADMIN-only access, monthly salary with advances/partial payouts, manual expenses and recurring-cost suggestions confirmed by user. Existing invoice-payment rights unchanged. Calendar and revenue-attribution rules pending; no implementation yet.


Finance scope clarification: Dakar business timezone, Monday–Sunday weeks and calendar months confirmed. First version reports payment surplus/cash movement only; profit/revenue recognition deferred.10.6 renamed accordingly. No planned costs or salary obligations counted as actual payout. No implementation yet.


Finance10.1 clarification: latest user correction requests immediate Gewinn auf Zahlungsbasis at each customer payment, net of actual refunds/operating payouts. Earlier no-profit-display decision superseded; no status-based accrual implied. See backend docs/finance-10.1-contract.md for proposed entities, dates, append-only corrections and legacy opening-balance treatment. Correction-period/backdating decisions pending; no implementation.


Finance10.1 date decisions confirmed: erroneous original payment period is restated by reversal with full later audit trace; new payouts/refunds use server recording day in Dakar with no backdating. Document/salary dates remain separate. Latest cash-basis result scope retained; schema/API review pending, no implementation.


## 10.2 – Einnahmenübersicht implementiert

10.1 UML/Datenmodell genehmigt. ADMIN-Menü **Finanzen** (/finance) liest das vorhandene Zahlungsjournal mit Dakar-Datum/Zahlungsart, Summary und paginierten Quellen, Korrekturen/Erstattungen/Altbeständen. Noch keine Ausgaben/Gehälter, deshalb sichtbar keine vollständige Gewinnzahl. Backend neu starten, Frontend neu laden und ADMIN anmelden. [Manuelle10.2-Abnahme](docs/finance-10.2-acceptance.md) offen.1387 Frontendtests/524 Backendtests, TypeScript/Build erfolgreich; bekannte pako-Warnung. Kein automatischer Commit.


## 10.3 – Ausgaben implementiert

10.2 vom Nutzer bestanden. Finanzen→Ausgaben: manuelle Kostenposten, Teil-/Restauszahlungen, Rücknahme, Lieferantenrefund mit Vorschau/Grund, Storno, Journal/Verlauf; nur ADMIN. Finanzübersicht zählt erfasste Auszahlungen und Refunds zum Gewinn auf Zahlungsbasis, fehlende Kosten/Gehälter bleiben ausdrücklich gekennzeichnet. Rechnungslinks in Einzelbuchungen kompakt gestaltet. Backend neu starten(V25), Frontend aktualisieren; [10.3 manuelle Abnahme](docs/finance-10.3-acceptance.md) offen.543 Backendtests/1412 Frontendtests, TypeScript/Build erfolgreich (pako bekannt). Keine automatische Überweisung und kein automatischer Commit.

Finanz-Ausgaben: Bestätigte und ungeklärte Vorgänge zeigen hervorgehobene Aktionsbuttons mit übersetztem Hinweis zum nächsten manuellen Schritt. Kein automatischer Replay. Offline-Teilabnahme bestanden; optische Nachabnahme offen.

Ausgaben-Aktionsbuttons: größer (mindestens 56px), rechts unter dem Handlungshinweis mit Trennlinie; auf schmaler Ansicht volle Breite. Letzte optische Abnahme offen.

Nutzerabnahme: finale Größe und Position der Ausgaben-Aktionsbuttons bestanden. Frühere offene optische Nachabnahme dieser Buttons erledigt; übrige Finanzabnahme bleibt separat.

## Abschluss 10.3 – Nutzerfreigabe

10.3 vom Nutzer abschließend genehmigt, einschließlich Zeitraumfilter und Ergebnisformel. Manuelle Ausgabenanlage, Auszahlungen/Restzahlung, Fehlbuchungsrücknahme, aktive und stornierte Lieferantenrefunds, Pflichtgründe/Audit, Schutzregeln, veraltete Version, Offline-Replay, Rollen/API403, Listenfilter, Zahlungsarten, Datum, I18n/Bedienung, Rechnungslinks und finale Aktionsbuttongestaltung bestanden gemäß Nutzerbefunden. Bewusst verbleibende Prüflücken: Seitenwechsel mangels Daten; archivierte Rechnungslinks. Tatsächlicher Antwortverlust nach Servercommit nicht manuell nachgestellt; Offline-Replay beweist diesen Sonderfall nicht. Bestehende automatisierte Absicherung getrennt behandeln. Letzte Verifikation unverändert: 543 Backendtests/1412 Frontendtests im vollen Implementierungslauf; spätere Aktionsdesignänderung mit 15 ExpensePage-Tests, TypeScript und Produktionsbuild, anschließende reine CSS-Größe/Position mit erfolgreichem Build, bekannte pako-Warnung. Keine neuen Tests bei dieser Dokumentationsfreigabe. Kein Commit durch Agenten. Nächster geplanter fachlicher Schritt: 10.4 wiederkehrende Kosten als Vorschläge, ohne automatische Buchung/Auszahlung; separate Beauftragung/Detailprüfung.

##10.4.1 Backend-Kostenvorlagen

Backend-Vorlagen und kalenderkorrekte Vorschläge implementiert (V26,573 Backendtests), manuelle API-Abnahme offen. Frontend unverändert; kein neuer Menüpunkt. Übernahme/Überspringen und Frontend folgen separat. Siehe Backend docs/finance-10.4.1-api.md; keine automatische Ausgabe/Zahlung.

## Abschluss10.4.1

10.4.1 vom Nutzer abschließend genehmigt: zuletzt Listensuche/Seitenwechsel korrekt und Ausgabenanzahl/Finanzsummen unverändert. Vorherige Einzelbefunde für monatliche/variable/vierteljährliche/jährliche Vorlagen, Monatsende/Schaltjahr, historische Fassungen, Idempotenz, Pause/Resume, Pflichtgrund/Retroaktivschutz und Rollen bleiben erhalten. Klarstellung am tatsächlichen Code geprüft: Intervall MONTHLY/QUARTERLY/YEARLY (1/3/12 Monate) ist unabhängig von expense categoryId (z.B.Miete/Strom/Wasser). Keine Einschränkung von Kategorien auf drei Werte und keine automatische Geldbewegung. Gesamter10.4-Frontend-/Übernahmeumfang damit nicht fertig. Nächster Schritt10.4.2: sichere Übernahme/Überspringen von Perioden und bestehende Ausgabenintegration, separat beauftragen. Verbleibende manuelle Einschränkung: mehrtägige Pause ohne Nachholen nicht real nachgestellt, gleicher-Tag-Resume bestätigt; automatisierter Kalenderfall bestanden.30 neue/573 gesamte Backendtests im Implementierungslauf bestanden; keine neuen Tests für reine Abnahmedokumentation. Ältere10.3-Prüflücken (Ausgabenlistenpagination, archivierte Rechnungslinks) nicht automatisch durch Vorlagenlistentest geschlossen. Kein Staging/Commit durch Agenten; Git-Befehle bereitgestellt.

##10.4.2 Backend-Periodenentscheidungen

Backend-V27: fällige Vorschläge bewusst als unbezahlte Ausgabe übernehmen, mit Pflichtgrund überspringen oder wieder freigeben.596 Backendtests bestanden, manuelle API-Abnahme offen. Frontendcode unverändert; eigene Vorlagenoberfläche folgt10.4.3. Bestehender Ausgabenbereich verarbeitet erzeugte Ausgabe ohne automatische Auszahlung. Anleitung: Backend docs/finance-10.4.2-api.md.

##10.4.3 – Oberfläche für wiederkehrende Kosten

Finanzen→Wiederkehrende Kosten: Vorlagenliste/Anlage/zeitliche Änderungen/Pause/Resume, Fälligkeiten mit Prüfansicht, bewusste Übernahme/Überspringen/Wiederfreigabe und Ausgabenlink. ADMIN-only, Frontend aktualisieren und BackendV27 bereithalten; keine neue Migration.1464 Frontendtests/TypeScript/Build erfolgreich (pako bekannt), manuelle Abnahme/Praktikabilität offen. [Manuelle Anleitung](docs/finance-10.4.3-acceptance.md). Ungeklärte Finanzwrites blockieren neue Ausgaben-/Vorlagenwrites, keine automatische Auszahlung/Wiederholung.

Technische Abnahmeergänzung10.4.3: Perioden-Auditprüfung auf späterer Seite und Abbruch nach101 Seiten gezielt automatisiert geprüft;18 Speichertests bestanden. Kein neuer vollständiger Testlauf nach diesen zwei zusätzlichen Tests. Routenwechsel/Reloadwarnung laut Nutzer bestanden, tatsächliche erzwungene Reload-Recovery nicht zugesichert.

Monatsauswahl10.4.3: Beginn/Gültig-ab/Endmonat zeigen Monatsnamen nach App-Sprache statt Browser-Locale, mit separatem Jahr und unverändertem YYYY-MM-Modell.1473 Frontendtests/TypeScript/Build erfolgreich, manuelle Nachprüfung offen. Früherer Stand1464 plus18gezielte Tests ist damit durch einen neuen vollständigen Lauf ergänzt.

Monatsfelder: Sprachwechsel und Eingabenerhalt vom Nutzer bestätigt. Neue kompakte gruppierte Gestaltung mit Kalenderhinweis/Jahrsegment/optionaler Löschaktion,32 gezielte Tests und Produktionsbuild bestanden. Optische/schmale/Tastatur-Nachabnahme offen; Gesamtabnahme10.4.3 nicht automatisch abgeschlossen.

## Abschluss10.4.3 – Nutzerfreigabe

10.4.3 vom Nutzer abschließend genehmigt. Letzter manueller Fall bestätigt: Status, Verknüpfung zur vorhandenen Ausgabe und Periodenverlauf bleiben nach erneutem Öffnen/Aktualisieren erhalten; Finanzsummen unverändert, keine doppelte Anlage. Finale Gestaltung/Sprachwechsel/Monatswerte/Entwurfserhalt/schmale Ansicht/Tastatur/Escape und gemeinsame Finanzsperre beider Richtungen zuvor vom Nutzer bestätigt; Routenwechsel und abgebrochener Reload mit genau einmal50-f-Ausgabe ebenfalls bestätigt. Genehmigung bleibt mit ausdrücklichen Prüflücken: ACCOUNTING mangels Konto nicht manuell geprüft (automatisierte Rollen-/Routentests bestanden); bestätigter Receipt mit anschließendem GET-Ausfall nicht manuell geprüft/automatisiert bestanden; Auditgrenzfall nicht manuell massenhaft nachgestellt, Perioden-Audit101-Seiten-Grenze und spätere-Seite-Nachweis gezielt automatisiert bestanden, Expense-Quelle gleiche Codegrenze ohne separaten Grenztest. Offline-Test ist kein Beweis tatsächlichen Antwortverlusts nach Servercommit; keine Recovery nach erzwungenem Reload/Logout zugesichert. Nicht einzeln bestätigte frühere Gesprächsbeispiele nicht als gesonderte Livebeobachtung darstellen. Letzter vollständiger Frontendlauf1473/60Dateien, App-/Spec-TypeScript und Build bestanden; anschließende reine Monatsfeldgestaltung mit32 gezielten Tests/Build erfolgreich, pako-Warnung bekannt, keine Budgeterhöhung. Backend596 Tests aus10.4.2 historisch getrennt, keine erneuten Anwendungstests für Abnahmedokumentation. Beide context/AGENTS/README/HELP/Finanz-/I18n-/Abnahmeunterlagen gepflegt. Gitstatus geprüft: Backend10.4.2-Code/V27 und zugehörige Doku noch uncommittet, Frontend10.4.3 ebenfalls; Gitbefehle für zwei zusammenpassende Commits bereitstellen, kein Commit/Staging durch Agenten. Nächster geplanter Schritt10.4.4 Integration/Abschluss wiederkehrender Kosten separat, Gehälter10.5 noch nicht implementiert. Ältere10.3-Prüflücken und Wolof/physischerDruck bleiben unverändert.

## Integration10.4.4 – Abschluss offen

10.4.3 genehmigt und laut Nutzer committet. Integration/Regression10.4.4 beauftragt; [Gesamtablauf und verbleibende Prüflücken](docs/finance-10.4.4-acceptance.md). Keine automatische Ausgabe/Auszahlung oder Gesamtfreigabe, Gehälter10.5 separat.

Verifikation10.4.4: vollständige Backend-Suite599 Tests bestanden,0 Fehler/0 übersprungen; vollständige Frontend-Suite1473 Tests in60 Dateien bestanden. App-/Spec-TypeScript und Produktionsbuild erfolgreich; nur bekannte pako-CommonJS-Warnung, keine Budgeterhöhung. Drei neue Backend-Integrationstests; fachlicher Produktionscode/Schema unverändert. Abschlussabnahme10.4.4 bleibt offen.

## Abschluss10.4 – Nutzerfreigabe

10.4 einschließlich10.4.4 vom Nutzer abschließend genehmigt. Letzter Integrationsfall bestanden: Periode bleibt übernommen und mit derselben Ausgabe verknüpft, zweite Übernahme gesperrt, Summen unverändert. Zuvor einmalige1.000-f-Ausgabe ohne Geldwirkung,200-f-Barauszahlung und200-f-Lieferantenerstattung bei weiterhin stornierter Ausgabe bestätigt; netto/Rest0 f und Gewinn wieder Ausgangswert, beide Journaleinträge erhalten. Letzte ausgeführte Regression599 Backendtests/1473 Frontendtests, App-/Spec-TypeScript und Produktionsbuild bestanden; bekannte pako-Warnung. Keine neuen Tests für diese Dokumentationsfreigabe. Dokumentierte Prüflücken bleiben bestehen (ACCOUNTING ohne manuelles Konto, GET-Ausfall nach Receipt/Auditgrenze nur automatisiert im beschriebenen Umfang, kein Beweis tatsächlichen Antwortverlusts nach Commit, keine Recovery nach erzwungenem Reload/Logout, mehrtägige Pause nicht real abgewartet; frühere10.3-Lücken/Wolof/physischer Druck). Nächster vorgeschlagener Schritt10.5 Gehälter: zunächst Anforderungen, keine Implementierung automatisch beauftragt. Kein Staging/Commit durch Agenten.

## Planung10.5

10.5 Anforderungen und Datenmodell ausdrücklich beauftragt, nicht Implementierung. Entwurf backend docs/finance-10.5-requirements.md erstellt: bestehende Employee-Identität, ADMIN-only, Monatsvereinbarung/Fassungen, eindeutiger SalaryMonth mit genau einer SALARY-Expense als Betragswahrheit und bestehendem Auszahlungsledger; keine Doppelzählung. Nettobetrag/anteilige Monate, echte Gehaltsrückzahlung (keine automatische Lieferanten-Sollreduzierung), Vorschüsse auf Zukunftsmonat/Storno-Endgültigkeit als offene Vorschläge vor Umsetzung bestätigen.10.4 genehmigt, Zwischenstand laut Nutzer committet. Kein Code/Schema/Tests/Commit; letzte Regression599 Backend/1473 Frontend bleibt historisch. Frühere Prüflücken erhalten.

## Umsetzung10.5.1 und bestätigte Regeln

10.5.1 ausdrücklich beauftragt und Backend implementiert; manuelle Abnahme offen. Die drei Gehaltsregeln sind vom Nutzer bestätigt, einschließlich desselben Gehaltsanspruchs für ADMIN über dessen bestehenden Mitarbeiterdatensatz. Neue V28 salary_agreements/revisions/events, V1–V27 unverändert. ADMIN-only /api/finance/salaries create/list/read/edit/events/preview, Mitarbeitersuche/Pagination; neue Vereinbarung/Änderung nur ACTIVE/nicht archiviert, Historie danach lesbar. Empfängerrolle oder vorhandenes Konto sind keine Gehaltsvoraussetzung, eigener ADMIN ausdrücklich getestet. Eine Vereinbarung je Mitarbeiter, positive Nettobeträge, inklusive Endmonat, zukünftige unveränderliche Fassungen, Pflichtgrund/expectedVersion. PREVIEW/NOT_STARTED/ENDED mit null statt fehlendem Betrag als0; keine Monatsposten-/Ausgaben-/Auszahlungsanlage. Requeststripe→Mitarbeiter→Vereinbarung, eindeutige Constraints, immutable Fassungen/Audit/Identität, atomarer gefrorener Receipt und identischer Replay. Keine Änderung von Mitarbeiter-DTOs, normalen Ausgabenregeln oder bestehenden Manager-Kassierrechten. SalaryMonth/SALARY-Ausgabenverknüpfung und spezielle Gehaltsrefund-Regel folgen10.5.2, Frontend10.5.3. API und manuelle Abnahme backend docs/finance-10.5.1-api.md. Gezielte Tests25 bestanden (22 Integration inkl.Rollenparameter,3 echte Paralleltests); voller Lauf einschließlich zusätzlichem Auditrollback derzeit offen. Initiale mehrdeutige Employee-Testtypbenennung durch EmployeeSummary behoben. Isolierte jobflow_test/jobflow_regression, keine Migration normaler Nutzerdatenbank/echte Geldbuchung. Frontendcode unverändert, daher kein neuer Frontendtest/Build. Frühere10.4-Prüflücken erhalten, kein Staging/Commit.

Abschließende Verifikation10.5.1: vollständige Maven-Suite625 Tests bestanden,0 Fehler/0 übersprungen.26 neue Gehaltstests:22 Integration inkl.Rollenparameter sowie3 echte Parallelfälle und1 Auditfehler-Rollback mit anschließendem identischem Replay. Isolierter Migrationstest erfolgreich aufV28, alte Checksummen unverändert. Voller Lauf ersetzt den vorherigen25erZwischenstand/offenen Verifikationsstatus. Frontendcode unverändert, keine neuen Frontendtests/Build. Manuelle Abnahme weiterhin offen; Backend neu starten und docs/finance-10.5.1-api.md verwenden. Kein Commit durch Agenten.

## Abschluss10.5.1 – Nutzerfreigabe

10.5.1 vom Nutzer abschließend genehmigt, einschließlich Archivprüfung: Historie bleibt lesbar, Änderungen gesperrt, nach Wiederherstellung employeeEligible=true; Finanzsummen unverändert. Manuell bestanden: Anlage/Vorschau, identischer Replay, Zukunftsfassungen/historische Werte/Audit, veraltete Version409, Überschreibschutz400, Pflichtgrund, NOT_STARTED/ENDED/inklusiver Endmonat, Rollen MANAGER/EMPLOYEE/CUSTOMER403 und ADMIN200, eigenes ADMIN-Gehalt, Empfänger ohne Konto, Suche/Pagination, ungültiger Betrag/Endmonat, zweite Vereinbarung409, Beschäftigungssperre und Archivierung/Wiederherstellung. ACCOUNTING mangels Konto ausdrücklich nicht manuell geprüft, automatisierter Rollenfall bestanden. Parallelzugriffe und Auditrollback automatisiert geprüft, keine manuelle Parallelprüfung behaupten. Letzter voller Backendlauf625 Tests bestanden, davon26 neue Gehaltstests; keine neuen Tests bei dieser Dokumentationsfreigabe. Frontendcode unverändert. Keine Monatsposten/Auszahlungen in10.5.1; nächster geplanter Schritt10.5.2 eindeutige Monatsanlage und spezielle Gehaltszahlungen/Korrekturen mit einmaliger Ergebnisintegration. Frühere Finanz-/Wolof-/Druck-/Recovery-Prüflücken bleiben erhalten. Kein Staging/Commit durch Agenten.
