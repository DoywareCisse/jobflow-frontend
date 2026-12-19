# Gesamtumsetzung JobFlow – Anforderungsabgleich

Stand: 15.12.2026. Der Nutzer hat die vollständige App-Implementierung nach seinen Anforderungen beauftragt, ausdrücklich über09.5 hinaus und ohne einzelne Implementierungsfreigaben zwischen den Modulen. Bestehende Abnahmen/Entscheidungen bleiben gültig. Dieses Dokument unterscheidet Anforderungen aus dem Gespräch/Projektkontext von bloßen früheren Umsetzungsvorschlägen. Lokaler Code und aktuelle Tests sind für den Iststand maßgeblich. Kein automatischer Commit/Deployment oder echter Geld-/Nachrichtenversand durch den Agenten.

## Verbindlicher Umfang

| Bereich | Bereits vorhanden | Ergänzt im Gesamtauftrag (Abnahme offen) |
|---|---|---|
| Identität und interne Konten | Mitarbeiterlogin, Rollen, Kontostatus, Letzter-ADMIN-Guard | Rechte für Kundentelefon-Freigabe in der UI, sichere Einbindung aller neuen Oberflächen |
| Leistungen | Interne Leseliste und ADMIN-Bildzuordnung | ADMIN-Anlegen/Bearbeiten/Archivieren, vollständige vorhandene Bildauswahl |
| Auftragsannahme | Atomare Anlage Kunde/Konto/Auftrag/Rechnung, bebildertes Formular, Review/Idempotenz | In Gesamtprozess einbinden; keine zweite Kunden-/Rechnungserstellung |
| Aufträge | Backend Lesen/Korrektur/Status, Status bisher nur über Rechnung | Interne Übersicht mit Suche/Status/Pagination, Detail und erlaubte Inhaltskorrektur, Status/Storno/Archiv-Verknüpfung |
| Rechnungen/Zahlungen | Interne ADM/MAN-Details/Liste, Teilzahlungen/Journal/PDF | Fehlbuchungsrücknahme, echte Erstattung, Auftragsstorno in UI, Server-Verfügbarkeitsprüfung unabhängig von Journal-Seiten, lesende Mitarbeiteransichten |
| Kunden intern | Leseliste, Suche für Annahme, Backend-Profil/Telefonanträge | Pagination/Suche/Detail/Profilpflege, Telefonantrag und erlaubte Entscheidung, Archivzugriff nach bestehender Rollenmatrix |
| Kundenportal | Backend-Login mit Telefon/Rechnungsnummer, Eigentümergrenzen | Kundenlogin, eigenes Profil, eigene Aufträge/Rechnungen/Belege, Telefonänderungsantrag. Keine Selbstregistrierung |
| Archiv | Backend Soft-Archiv/Restore/History mit Rollen/Invarianten | Oberfläche für erlaubte Typen, History und ADMIN-Restore, Bestätigungen/Fehlerbehandlung |
| Dashboard/Kiosk | Allgemeiner Dashboard-Platzhalter | Nützliche rollenabhängige Einstiegspunkte/Statusübersicht, neutraler Ruhebildschirm und Inaktivitätssperre persönlicher Sitzung |
| Kundenkommunikation | Digitale manuelle Entwürfe, PDF/kleiner Druckbeleg, Fertigmeldung | Bestehende bewusste digitale Weitergabe in alle relevanten Ansichten integrieren; automatischer Provider nur bei geklärtem Dienst |
| Qualität | Frontend1205, Backend479 zuletzt nachgewiesen | Tests neuer Verträge/DOM/Integration/Security, Gesamtregression, TypeScript/Build, Abnahmeanleitung und Dokumentationspflege |

## Unveränderte Fachregeln

- Kein Kunden-Selbstregistrieren; Anlage bei erster gemeinsamer Auftrags-/Rechnungsaufnahme, Kunde/Account/Order/Invoice atomar.
- Persönliche interne Konten; Kiosk ist Mitarbeiterarbeitsplatz, keine öffentliche Kundendatenanzeige. Auth bleibt im Speicher, kein implizites Refresh/Tokenpersistieren oder Login-Return-URL.
- ADMIN/MANAGER kassieren/korrigieren/erstatten; ADMIN allein verwaltet Katalog und archiviert. Backendrollen/Ownerguards und Letzter-ADMIN-Sperre bleiben maßgeblich. Konto-, Beschäftigungs- und Archivstatus getrennt.
- Bestehende Positionen behalten gespeicherte Preise/Einheiten; neue Positionen übernehmen Server-Katalogpreise. NORMAL drei folgende Montag–Samstag-Tage, EXPRESS wie vereinbart.
- Rücknahme einer unberührten Fehlbuchung vollständig; echte Erstattung mit Rechnungskorrektur oder bei Storno, keine neue Forderung auf erlassenen Betrag, stornierter Rest null. Journaloriginale unverändert.
- Bei ungeklärten Geld-Schreibvorgängen denselben Körper/Schlüssel erhalten, keine automatischen Wiederholungen. Frische Zustandsverifikation, Session-/Routegrenzen und PDF-Invalidierung gelten auch für neue Aktionen.
- Keine früheren Flyway-Migrationen ändern. Neue SQL-Version fertigstellen bevor sie in beobachtete Ressourcen gelangt; keine Historien-Reparatur oder normale Datenbankbereinigung.
- Keine Preis-/Paket-/Steuer-/Geschäftsdaten aus Fotos erraten. Kein zusätzlicher Passwortreset/Rollenwechsel/Offline-Sync/Native-App allein aus „vollständig“ erfinden, soweit dafür keine Fachanforderung vorliegt.

## Bestätigte Konfiguration

Der Nutzer hat 5 Minuten Inaktivität mit Warnung bestätigt (Warnung30 Sekunden vorher, Weiterarbeiten, Jetzt sperren). Neutrales Kioskbild nach Sperre, erneute persönliche Anmeldung; serverseitige Durchsetzung. Digitale Fertigmeldungen bleiben bewusst ausgelöste Nachrichtenentwürfe auf dem Gerät. Kein automatischer Versanddienst.

## Implementierter Stand

Alle Bereiche der obigen bekannten Anforderungsliste sind jetzt im Code verbunden. Zusätzliche Rechnungsnummer-Sperre nutzt den vorhandenen revoke-login-Vertrag; sie verhindert neue Logins, beendet allein aber keine bereits ausgestellten Kunden-JWTs. Rollen für Lesen und finanzielle Änderungen sind getrennt. Archivierung führt nach verifiziertem Zustand ins passende Archiv; Restore bleibt ADMIN vorbehalten. Aktuelle Auftragszahlen werden bewusst geladen, keine erfundenen Dashboardwerte. Neue Kataloganlage wird nach unklarem Ergebnis niemals automatisch wiederholt; ohne zuordenbare Anlageantwort muss der Katalog manuell geprüft werden.

Neue Migrationen: V23 speichert serverseitige Anmeldesitzungen ohne JWT-Klartext, V24 erweitert nur die erlaubten Bildschlüssel. V21 bleibt unverändert; keine History-Reparatur. Die 13 vorhandenen PNGs sind bewusst registriert, nicht neu erzeugt oder in bestehende Katalogdaten importiert. Insgesamt47 Bildschlüssel.

Frontend-Sitzungszeit: `IDLE_TIMEOUT_MS` standardmäßig300000; Backend `security.session.idle-timeout` standardmäßig `PT5M`. Bei späterer Konfigurationsänderung beide Werte gemeinsam pflegen. Benutzeraktivität löst gedrosselte Activity-Requests aus, keine Hintergrundverlängerung ohne Bedienung. Logout/Lock sperrt den aktuellen Login serverseitig; lokales Löschen geschieht sofort, auch bei Netzfehler. Offline kann die App keine bestätigte Server-Widerrufswirkung behaupten; serverseitige Inaktivität bleibt wirksam. Frühere JWTs ohne neue Sitzungs-ID erfordern eine neue Anmeldung.

Abschlussprüfung15.12.2026: Frontend1267 Tests/47 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; Backend clean test509 Tests/37 Klassen ohne Fehler/Skips. Bekannte pako-CommonJS-Warnung bleibt. Prüfergebnisse stehen zusätzlich in beiden context.md. HTTP-/PDF-/Routertests sind automatisierte Simulationen; keine agentenseitige Live-Abnahme, tatsächliche Kundenkommunikation oder physische Druckprüfung.

## Manuelle Gesamtabnahme

1. Backend vollständig neu starten und Frontend starten. Flyway soll V23/V24 normal anwenden und vorhandene Migrationen validieren; danach neu anmelden. Kein repair ausführen. Bereits durch den Nutzer gestartete Instanzen wurden vom Agenten nicht neu gestartet oder gegen die normale DB beschrieben.
2. Als ADMIN in **Leistungen** eine synthetische Leistung anlegen, bearbeiten, neues Bild auswählen. Als EMPLOYEE lesen, ohne Schreibaktionen. Keine Preise aus dem Foto automatisch erwarten.
3. Über **Auftragsannahme** einen synthetischen Auftrag anlegen; über **Aufträge** nach Name/Rechnungsnummer und Status suchen, Seiten wechseln, Detail und Inhaltskorrektur prüfen. Ursprünglicher Erfasser/Kunde und gespeicherte Preise bleiben erhalten. Status über Rechnung bis Abholbereit/Abgeholt führen; dort Fertigmeldung bewusst vorbereiten.
4. Als ADMIN/MANAGER eine Teilzahlung mit Bargeld/Orange Money/Wave buchen. Im Journal eine unberührte Fehlbuchung vollständig zurücknehmen. Auf einer anderen tatsächlichen Testzahlung Erstattung mit Betrag/Methode/Pflichtgrund testen: aktive Rechnung reduziert Summe und bezahlt gleich stark, zuvor offener Rest bleibt. Bei storniertem Auftrag bleibt Rest null; neue Zahlung ist gesperrt. Abbruch einer Bestätigung darf nicht schreiben.
5. Rechnung/PDF nach Änderungen neu öffnen/erzeugen: richtige Leistungen, Erfasser, Summe, bezahlt, Rest und Termin. Digital zuerst, bei Bedarf80mm oderA6. Entwurf/Teilen ist kein Zustellnachweis; echte Druckerunterstützung separat prüfen.
6. **Kunden** suchen, Seiten wechseln, Profil ändern, Telefonänderung beantragen. Als ADMIN freigeben/ablehnen. Unter **Konten → Telefonfreigabe** Zusatzrecht für einen anderen Mitarbeiter erteilen/entziehen und als dieser prüfen. Keine direkte Nummerüberschreibung.
7. **Kundenzugang** mit lokaler Telefonnummer und freigegebener Rechnungsnummer öffnen: nur eigene Aufträge/Rechnungen/Profil, PDF verfügbar. Fremde IDs müssen abgewiesen werden. Keine Registrierung. Als ADMIN/MANAGER eine Rechnungsnummer für neue Anmeldungen sperren und neuen Login damit prüfen; dies ist kein Widerruf bereits ausgestellter JWTs.
8. Einen geeigneten synthetischen Datensatz archivieren, Archiv/Verlauf prüfen und als ADMIN wiederherstellen. Auftrag/Rechnung bleiben gekoppelt; unbezahlte aktive Rechnungen und Selbstarchivierung bleiben gesperrt. Kontoarchivierung und Mitarbeiterarchivierung sind getrennt.
9. **Dashboard** bewusst aktuelle Auftragszahlen laden und Statuslinks öffnen. **Jetzt sperren** zeigt neutralen Ruhebildschirm ohne Kundendaten. Erneut anmelden,270 Sekunden nichts bedienen: Warnung; Weiterarbeiten verlängert. Nach300 Sekunden ohne Aktivität Sperre. In einem zweiten Browserlogin prüfen: Abmelden widerruft nur den betreffenden Login.
10. Als EMPLOYEE/ACCOUNTING Auftrags-/Rechnungslesen ohne Zahl-/Storno-/Statusaktionen prüfen. Als CUSTOMER keine internen Menüs. Browserneuladen meldet weiterhin ab, da Tokens absichtlich nur im Speicher liegen.

Gesamtabnahme bleibt offen, bis der Nutzer diese Abläufe bestätigt. Bereits akzeptierte frühere Kapitel bleiben akzeptiert. Git-Befehle nach Gesamtfreigabe; kein automatisches Staging/Commit.

## Ausführung

Die noch offenen Module werden ohne erneute Freigabe einzelner Umsetzungsschritte implementiert. Status und tatsächliche Prüfungen werden fortlaufend in beiden context.md dokumentiert. Gesamtfreigabe und Git-Commits bleiben nach reviewbarem Ergebnis beim Nutzer. Manuelle Abnahmen werden nicht aus Testdoubles abgeleitet. Bestehende Zusatzbilder bleiben bis zu ihrer ausdrücklich dokumentierten Integration unverändert.


## Präzisierung Mitarbeiterkiosk

Kiosk und Mitarbeiterlogin enthalten keine Kundeneinstiege. Nach5 Minuten ohne Aktivität neutraler Logo-Ruhebildschirm; gesamte Fläche als nativer Link öffnet bei Berührung/Klick/Enter den Mitarbeiterlogin. Unbenutzter Mitarbeiterlogin kehrt ebenfalls nach5 Minuten zurück; bei Aufwecken neue Frist. Separaten Kundenlogin /customer/login direkt öffnen: Telefon/Rechnungsnummer und bestehende Eigentümergrenzen unverändert. Öffentliche URL/QR benötigt reale Domain, keine Freigabe/Deployment durch diese Änderung. Manuell prüfen: Ruhebildschirm ohne Kundeneinstieg → Berührung → Mitarbeiterlogin, erneute5-Minuten-Inaktivität, unabhängiger Kundenzugang.

### Dashboard design

Internal overview uses role-gated intake, three native shortcut cards and four status-filter cards. Counts remain explicitly requested through the accessible refresh icon using existing server totals; unavailable/loading/error counts display an em dash, verified zero displays 0. Refresh is disabled while loading. Customer dashboard only links to the owned portal/profile. Verify role visibility, initial unknown counts, refresh/error recovery and filtered-list navigation.

### Customer directory layout

Customer list uses a native top-right search form, persistent count/archive/refresh header, grouped customer/contact columns and a catalogue-style Edit link. Server search, paging and role/session cancellation are unchanged. Verify filtered paging/refresh, no-match recovery, customer-profile navigation and narrow viewport table scrolling. Creation remains part of first intake.

### Archive layout

Archive has a persistent area/refresh header, catalogue-style record table and a separate selected-record history card. Closing history cancels its read; dates render DD.MM.YYYY HH:mm and known archive events use German labels. ADMIN restoration still confirms and verifies direct archive state, then refreshes records and closes history. Non-ADMIN customer archive access stays read-only. Check empty/loading/error states, selection/close, pagination and permitted restoration with synthetic data.

### Employee edit layout

Profile fields are grouped into personal/contact/job sections with a responsive two-column layout and compact Cancel/Save footer. Employment status and collapsible archive controls are outside the profile form; they retain existing confirmations, dirty/mutation guards and self-archive prohibition. Verify profile validation/save, self-phone logout warning, status confirmation and archive cancel with synthetic data.

### Employee-account creation layout

Candidate and access cards share the existing reactive form; the separate candidate select is natively associated by form ID. German role labels preserve EMPLOYEE/MANAGER command values. Extended password rules are collapsible; clearing on submit and session changes remains unchanged. No actionable form without candidates; Cancel is hidden while sending. Verify real candidate selection, role selection, password validation, submit and success return with synthetic data.

### Account permission layout

Separate account summary and additional phone-approval permission card use German labels and an explicit ADMIN role-right notice. Archive controls are collapsible, with a self-archive prohibition notice. Operation-scoped feedback retains read-only verification for uncertain writes; no automatic command replay. Verify grant/revoke confirmation, blocked-state inspection, self-archive notice and narrow layout.

### Employee creation layout

Employee creation matches the accepted edit layout with personal/contact/job sections, paired fields and compact Cancel/Create actions. Existing validation and submit behavior are unchanged; separate account creation is explained before submit and in success feedback. Verify invalid fields, synthetic employee creation, cancel/return and narrow layout.

### Account directory layout

Five columns group employee contact/employment/archive details, role, account status/login eligibility and actions. The status badge is separate from the status action; German display labels retain API enum values. Live URL search/debounce/pagination and guarded status writes are unchanged. Verify search/reset, size/pages, rights navigation, status confirmation/cancel, self-account and blocked activation, including narrow layout.

### Employee directory layout

Employee list matches account/customer directories with top-right live search, persistent count/size/refresh header and grouped admin columns. Basic view remains ID/name/phone only; email/job/status/edit/create are permission-gated. Existing server search, URL paging and session guards are unchanged. Verify both projections, search/reset, size/page/refresh and edit navigation, including narrow layout.

### Customer portal order cards

Owned order cards use state-aware collection text: due date for ongoing work, ready/collected/cancelled messages otherwise. Cancellation takes precedence and its zero balance is labelled explicitly. Total/paid/balance, customer invoice links and wrapped invoice numbers remain visible; no staff actions. Guarded refresh/paging reuse existing owner/session resources. Verify customer-only navigation, collection states, pagination and smartphone layout.

### Application shell design before internationalization

Local SVG icons accompany permitted navigation and visible role labels; lock/logout remain separate accessible buttons. Mobile navigation is an inline disclosure, not a modal: aria-expanded/controls, Escape returns focus, successful/skipped navigation closes it and focuses main. A skip link and print rules remain available. Existing role/auth/session/customer-kiosk boundaries are unchanged. Validate desktop/mobile and keyboard flows before the subsequent French/English/German/Wolof phase.

### Runtime internationalization – initial slice

French default with FR/EN/DE/Wolof picker. Shell, employee/customer sign-in, kiosk and dashboard now use typed local catalogs and live signal-based rendering. Other domain pages/output are not yet translated; see [migration plan](internationalization.md). Wolof is pending user wording review with explicit French fallback, not an invented translation; see [report](wolof-review.md). Language persistence stores only its code and never changes auth, drafts, routes or commands. Legacy German acceptance fixtures are explicitly test-only; dedicated tests verify French default and switching.

### Management internationalization and compact language picker

Second slice translates employee/account/customer management and self-profile, including canonical local error messages, validation and complete parameterized confirmations. API values, entered names, drafts and command guards remain unchanged. Local SVG flags accompany a native accessible language select; expanded options retain language names. All display currency now uses lowercase f, including existing customer-copy/PDF output, with FCFA contract validation intact. See [migration scope](internationalization.md) and [expanded Wolof review](wolof-review.md). Other domain-page and output wording is still pending translation.

## Catalogue and intake internationalization – 2026-12-16

FR/EN/DE now cover service list/create/edit/image selection and full intake/edit/review/submission feedback. Stored service/customer data and raw API enums are preserved; locale-aware exact cent display retains f and contract FCFA. Switching languages preserves drafts and uncertain frozen requests; explicit retry reuses the same body/key. New drafts get a localized initial title; existing titles never change on switching. Native flag picker is compact on login and matches lock/logout sizing in the header. Wolof remains explicit French fallback; the review CSV contains602 keys. Automatic frontend verification:1324 tests/49 files, both TypeScript projects and production build; only existing pako warning. Manual wording/layout acceptance pending; backend unchanged. See frontend docs/internationalization.md and docs/wolof-review.md.

## Order/invoice localization – 2026-12-16

FR/EN/DE now cover internal order/invoice lists/details, order correction/status/cancellation, payment entry/journal/reversal/refund and receipt delivery. Complete local confirmations and known errors translate at render boundaries; stored business data, raw enums, calculations and frozen writes are preserved. Lazy document catalogs load before guarded routes. Customer drafts/subjects and small PDFs/print use the selected language; PDF operations capture language and stale-language files/results are discarded, with no automatic regeneration or sending. Shared receipt host has its own language tag. Catalogue refresh is an accessible icon matching the list actions. Wolof remains French fallback;897 keys are awaiting review. Verified1330 tests/49 files, both TypeScript projects, production build and six in-memory multi-page receipt checks across FR/EN/DE and80mm/A6; only existing pako warning. Manual acceptance pending; backend unchanged. Remaining portal/archive wording is a subsequent slice.

## Portal/archive localization and employee read-only access – 2026-12-16

Customer order overview, own invoice and archive/history/restore wording now use FR/EN/DE, with French fallback for pending Wolof. Switching preserves pages, selection, pending reads and uncertain-write blocks; stored names/data and canonical API values stay unchanged. The archive area select matches the requested URL. Own invoice text uses the existing localized receipt presentation. Shared typed key order reduces duplicated catalog identifiers; no translation provider.

EMPLOYEE is read-only, superseding older phone-permission delegation to that role. Profile save/phone request/decision handlers and UI are blocked, and customer links say Open. Backend separates customer GET from writes, retains additional method guards and ignores/rejects legacy employee phone authorities. New grants to EMPLOYEE are rejected; old flags can be explicitly revoked. ADMIN/MANAGER customer management and CUSTOMER-owned self-service remain allowed. Restart the backend and sign in again to review the corrected behavior. No migration or normal database update is needed. Frontend1337 tests/49 files, both TypeScript projects and production build pass; existing pako warning only. Backend regression passes511 tests with no failures/errors/skips, including isolated PostgreSQL concurrency and H2 tests; manual review remains pending.

## Acceptance – 2026-12-16

The user confirmed portal/archive localization and normal-employee read-only behavior. This supersedes earlier pending acceptance notes for that slice. Proposed next step: shared FR/EN/DE wording/accessibility/responsive consistency review, followed by user-approved Wolof terms from the existing review report. No further implementation authorized yet. Documentation-only update; actual previous verification remains recorded in both contexts. No staging or commit.

## Manual whole-app acceptance and employee notifications – 2026-12-17

Wolof is paused. Use the new frontend docs/manual-app-acceptance.md, starting with Block1; all manual result fields are initially open. Finance follows explicit whole-app acceptance and still needs detailed rules/roles.

EMPLOYEE may read and prepare customer text drafts/copy/share, including a ready notification only for COMPLETED noncancelled work. Employee PDF controls are absent and PDF handlers/service reject calls before resources/rendering, with session rechecks after async work. Existing ADMIN/MANAGER/ACCOUNTING documents and CUSTOMER-owned PDFs remain available. No new backend write permission or automatic sending. PDFs are generated locally, so this correction changes frontend authorization rather than a server PDF endpoint. Frontend1352 tests/50 files, both TypeScript projects and production build pass; only existing pako warning. Backend unchanged/not rerun (last511 successful tests). No manual browser/provider/print result claimed, no normal DB mutation or commit.

## Manual acceptance progress – 2026-12-17

User passed Block1: ordinary employees can read and inform customers, with PDF blocked. Block2 (login/logout/kiosk/session timeout and reload) is now being checked. All Block2 results and overall acceptance remain open. See frontend docs/manual-app-acceptance.md. Documentation-only update; no application checks repeated or commit performed.

## Existing-order administration – 2026-12-17

MANAGER may create/intake and read orders; only ADMIN may edit/save existing content, progress status, cancel or archive an order/invoice pair. Frontend separates assignmentIntake from assignmentManagement and separates financial payment access from status/cancellation. Backend enforces the order rule through HTTP and service authorization; archive/restore controllers explicitly require ADMIN. ADMIN editing an OPEN order created by another employee preserves the original acceptor/customer. Existing business immutability, money and archive constraints remain. Other previously authorized customer/payment/document rights are unchanged by this order-role correction.

Manual Block2 is paused after the user’s B2-02 report. R-A-01..04 in frontend docs/manual-app-acceptance.md compare both roles against the same OPEN order. Restart backend, refresh frontend and sign in again before retesting. No manual pass is inferred from automated results. Frontend1354 tests/50 files, app/spec TypeScript and production build pass; backend final count is recorded in context.md. No normal DB mutation, migration edit or commit.
