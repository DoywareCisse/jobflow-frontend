# Finanzmodul – Planung

Verbindlicher Arbeitsstand: [Anforderungsentwurf und Implementierungsreihenfolge](../../../jobflow-management-api/jobflow/docs/finance-requirements.md).

Status:10.1 genehmigt,10.2 manuell bestanden.10.3 manuelle Ausgaben/Erstattungen/Storno und Ergebnisintegration implementiert, automatisch geprüft; manuelle Abnahme offen. Der Plan verbindet das bestehende Zahlungsjournal mit separaten Ausgaben-, Wiederholungs- und gegebenenfalls Gehaltsdaten. Neueste Nutzerkorrektur: sofortige Ergebnis-/Gewinnanzeige ab jeder Kundeneinzahlung, auf Zahlungsbasis und unabhängig vom Auftragsstatus. Periodengerechte Abgrenzung bleibt separat. Bestätigt: zunächst ADMIN-only (einschließlich Gehälter), Monatsgehälter mit Vorschüssen/Teilzahlungen, manuell bestätigte Ausgaben und nur vorgeschlagene Fixkosten. Bestätigt: Africa/Dakar, Woche Montag–Sonntag, Kalendermonat. Bestätigt: Fehlbuchung berichtigt Originalperiode; neue Auszahlungen nur am serverseitigen Erfassungstag in Dakar, keine Rückdatierung.

Vorgeschlagene Reihenfolge:10.1 Fachvertrag →10.2 Einnahmen lesend →10.3 Ausgaben →10.4 wiederkehrende Kosten →10.5 Gehälter →10.6 Finanzübersicht/Gewinn auf Zahlungsbasis →10.7 Abstimmung/Export →10.8 Integration/Abnahme.

UI: eigener Bereich Finanzen in der bestehenden App, vorhandene Tabellen/Dialoge/I18n wiederverwenden. Menü-/Route-/API-/Gehaltszugriff für das neue Modul ausschließlich ADMIN; vorhandene MANAGER-Kassierrechte auf Rechnungen bleiben unverändert. Keine neuen Rechte für EMPLOYEE/CUSTOMER oder Änderung bestehender Auftragsrechte aus dem Plan ableiten.


[10.1 Datenmodell und Buchungsregeln](../../../jobflow-management-api/jobflow/docs/finance-10.1-contract.md): bestehende Kundenzahlungen nicht duplizieren; neue Kostenposten/Auszahlungen/Vorlagen/Gehaltsvereinbarungen, nachvollziehbare Korrekturen und getrennte Altbestände. Korrektur der Originalperiode und Verbot von Rückdatierung bestätigt; Gesamtmodell genehmigt;10.2 implementiert, weitere Schritte noch offen.


[10.2 manuelle Abnahme](finance-10.2-acceptance.md): Backend neu starten, als ADMIN Finanzen öffnen. Keine vollständige Gewinnzahl behaupten, solange Ausgaben/Gehälter fehlen; sichtbar gekennzeichnet.


[10.3 Abnahme](finance-10.3-acceptance.md): Backend neu starten(V25), ADMIN-Finanzbereich→Ausgaben. Kompakte Rechnungslinks im Kundenbuchungsjournal, echte Kostenjournale separat. Fixkostenvorlagen/Gehälter weiterhin10.4/10.5.

## Abschluss 10.3 – Nutzerfreigabe

10.3 vom Nutzer abschließend genehmigt, einschließlich Zeitraumfilter und Ergebnisformel. Manuelle Ausgabenanlage, Auszahlungen/Restzahlung, Fehlbuchungsrücknahme, aktive und stornierte Lieferantenrefunds, Pflichtgründe/Audit, Schutzregeln, veraltete Version, Offline-Replay, Rollen/API403, Listenfilter, Zahlungsarten, Datum, I18n/Bedienung, Rechnungslinks und finale Aktionsbuttongestaltung bestanden gemäß Nutzerbefunden. Bewusst verbleibende Prüflücken: Seitenwechsel mangels Daten; archivierte Rechnungslinks. Tatsächlicher Antwortverlust nach Servercommit nicht manuell nachgestellt; Offline-Replay beweist diesen Sonderfall nicht. Bestehende automatisierte Absicherung getrennt behandeln. Letzte Verifikation unverändert: 543 Backendtests/1412 Frontendtests im vollen Implementierungslauf; spätere Aktionsdesignänderung mit 15 ExpensePage-Tests, TypeScript und Produktionsbuild, anschließende reine CSS-Größe/Position mit erfolgreichem Build, bekannte pako-Warnung. Keine neuen Tests bei dieser Dokumentationsfreigabe. Kein Commit durch Agenten. Nächster geplanter fachlicher Schritt: 10.4 wiederkehrende Kosten als Vorschläge, ohne automatische Buchung/Auszahlung; separate Beauftragung/Detailprüfung.

## 10.4 – Anforderungsphase

10.3 genehmigt. Aktuell nur Anforderungen: [Backend-Detailentwurf](../../../jobflow-management-api/jobflow/docs/finance-10.4-requirements.md). Detailregeln noch zur Nutzerfreigabe; Backend-Vorlagen/Kalender, atomare Übernahme, Frontend und Integration als getrennte Schritte vorgeschlagen. Keine automatische Ausgabe oder Auszahlung.

## Aktueller Stand10.4.1

Anforderungen als Umsetzungsgrundlage akzeptiert. Backend Vorlagen/Fälligkeitsberechnung mitV26 implementiert,573 Backendtests bestanden, manuelle API-Abnahme offen. [Postman/API-Anleitung](../../../jobflow-management-api/jobflow/docs/finance-10.4.1-api.md). Frontend unverändert, noch kein Vorlagenmenü.10.4.2 übernimmt/überspringt Perioden sicher,10.4.3 ergänzt Frontend; keine automatische Ausgabe/Auszahlung.

## Abschluss10.4.1

10.4.1 vom Nutzer abschließend genehmigt: zuletzt Listensuche/Seitenwechsel korrekt und Ausgabenanzahl/Finanzsummen unverändert. Vorherige Einzelbefunde für monatliche/variable/vierteljährliche/jährliche Vorlagen, Monatsende/Schaltjahr, historische Fassungen, Idempotenz, Pause/Resume, Pflichtgrund/Retroaktivschutz und Rollen bleiben erhalten. Klarstellung am tatsächlichen Code geprüft: Intervall MONTHLY/QUARTERLY/YEARLY (1/3/12 Monate) ist unabhängig von expense categoryId (z.B.Miete/Strom/Wasser). Keine Einschränkung von Kategorien auf drei Werte und keine automatische Geldbewegung. Gesamter10.4-Frontend-/Übernahmeumfang damit nicht fertig. Nächster Schritt10.4.2: sichere Übernahme/Überspringen von Perioden und bestehende Ausgabenintegration, separat beauftragen. Verbleibende manuelle Einschränkung: mehrtägige Pause ohne Nachholen nicht real nachgestellt, gleicher-Tag-Resume bestätigt; automatisierter Kalenderfall bestanden.30 neue/573 gesamte Backendtests im Implementierungslauf bestanden; keine neuen Tests für reine Abnahmedokumentation. Ältere10.3-Prüflücken (Ausgabenlistenpagination, archivierte Rechnungslinks) nicht automatisch durch Vorlagenlistentest geschlossen. Kein Staging/Commit durch Agenten; Git-Befehle bereitgestellt.

## Aktueller Stand10.4.2

10.4.1 genehmigt. Backend Periodenvorschau/Übernahme/Überspringen/Wiederfreigabe implementiert mit V27,596 Backendtests erfolgreich, manuelle Abnahme offen. [API/Postman](../../../jobflow-management-api/jobflow/docs/finance-10.4.2-api.md). Kein Frontendcode geändert; Vorlagenfrontend erst10.4.3. Übernommene Ausgabe kann bestehenden Ausgabenbereich nutzen; Auszahlung getrennt. Neue Periodenvorschauversionen und eingefrorene Writes bei Frontendintegration erhalten.

## Aktueller Stand10.4.3

Frontend implementiert,1464 Tests/59Dateien, App-/Spec-TypeScript/Build erfolgreich; manuelle UI-/Praktikabilitätsabnahme offen. [Abnahme](finance-10.4.3-acceptance.md). Navigation Finanzen→Wiederkehrende Kosten; Vorlagen und Perioden lesen/prüfen/bewusst verarbeiten, vorhandene V27-API. Kein Backendcode in diesem Schritt geändert. Gemeinsame ungeklärte Finanzsperre für Ausgaben und Vorlagen, keine automatischen Writes.

Nachbesserung10.4.3: App-sprachige Monatsauswahl für Beginn/Gültig-ab/Endmonat implementiert, ISO-Werte stabil;1473 Frontendtests, TypeScript/Build erfolgreich. Manuelle Sprach-/Praktikabilitätsabnahme weiterhin offen.

## Abschluss10.4.3 – Nutzerfreigabe

10.4.3 vom Nutzer abschließend genehmigt. Letzter manueller Fall bestätigt: Status, Verknüpfung zur vorhandenen Ausgabe und Periodenverlauf bleiben nach erneutem Öffnen/Aktualisieren erhalten; Finanzsummen unverändert, keine doppelte Anlage. Finale Gestaltung/Sprachwechsel/Monatswerte/Entwurfserhalt/schmale Ansicht/Tastatur/Escape und gemeinsame Finanzsperre beider Richtungen zuvor vom Nutzer bestätigt; Routenwechsel und abgebrochener Reload mit genau einmal50-f-Ausgabe ebenfalls bestätigt. Genehmigung bleibt mit ausdrücklichen Prüflücken: ACCOUNTING mangels Konto nicht manuell geprüft (automatisierte Rollen-/Routentests bestanden); bestätigter Receipt mit anschließendem GET-Ausfall nicht manuell geprüft/automatisiert bestanden; Auditgrenzfall nicht manuell massenhaft nachgestellt, Perioden-Audit101-Seiten-Grenze und spätere-Seite-Nachweis gezielt automatisiert bestanden, Expense-Quelle gleiche Codegrenze ohne separaten Grenztest. Offline-Test ist kein Beweis tatsächlichen Antwortverlusts nach Servercommit; keine Recovery nach erzwungenem Reload/Logout zugesichert. Nicht einzeln bestätigte frühere Gesprächsbeispiele nicht als gesonderte Livebeobachtung darstellen. Letzter vollständiger Frontendlauf1473/60Dateien, App-/Spec-TypeScript und Build bestanden; anschließende reine Monatsfeldgestaltung mit32 gezielten Tests/Build erfolgreich, pako-Warnung bekannt, keine Budgeterhöhung. Backend596 Tests aus10.4.2 historisch getrennt, keine erneuten Anwendungstests für Abnahmedokumentation. Beide context/AGENTS/README/HELP/Finanz-/I18n-/Abnahmeunterlagen gepflegt. Gitstatus geprüft: Backend10.4.2-Code/V27 und zugehörige Doku noch uncommittet, Frontend10.4.3 ebenfalls; Gitbefehle für zwei zusammenpassende Commits bereitstellen, kein Commit/Staging durch Agenten. Nächster geplanter Schritt10.4.4 Integration/Abschluss wiederkehrender Kosten separat, Gehälter10.5 noch nicht implementiert. Ältere10.3-Prüflücken und Wolof/physischerDruck bleiben unverändert.

## Integration10.4.4 – Abschluss offen

10.4.3 genehmigt und laut Nutzer committet. Integration/Regression10.4.4 beauftragt; [Gesamtablauf und verbleibende Prüflücken](finance-10.4.4-acceptance.md). Keine automatische Ausgabe/Auszahlung oder Gesamtfreigabe, Gehälter10.5 separat.

Verifikation10.4.4: vollständige Backend-Suite599 Tests bestanden,0 Fehler/0 übersprungen; vollständige Frontend-Suite1473 Tests in60 Dateien bestanden. App-/Spec-TypeScript und Produktionsbuild erfolgreich; nur bekannte pako-CommonJS-Warnung, keine Budgeterhöhung. Drei neue Backend-Integrationstests; fachlicher Produktionscode/Schema unverändert. Abschlussabnahme10.4.4 bleibt offen.

## Abschluss10.4 – Nutzerfreigabe

10.4 einschließlich10.4.4 vom Nutzer abschließend genehmigt. Letzter Integrationsfall bestanden: Periode bleibt übernommen und mit derselben Ausgabe verknüpft, zweite Übernahme gesperrt, Summen unverändert. Zuvor einmalige1.000-f-Ausgabe ohne Geldwirkung,200-f-Barauszahlung und200-f-Lieferantenerstattung bei weiterhin stornierter Ausgabe bestätigt; netto/Rest0 f und Gewinn wieder Ausgangswert, beide Journaleinträge erhalten. Letzte ausgeführte Regression599 Backendtests/1473 Frontendtests, App-/Spec-TypeScript und Produktionsbuild bestanden; bekannte pako-Warnung. Keine neuen Tests für diese Dokumentationsfreigabe. Dokumentierte Prüflücken bleiben bestehen (ACCOUNTING ohne manuelles Konto, GET-Ausfall nach Receipt/Auditgrenze nur automatisiert im beschriebenen Umfang, kein Beweis tatsächlichen Antwortverlusts nach Commit, keine Recovery nach erzwungenem Reload/Logout, mehrtägige Pause nicht real abgewartet; frühere10.3-Lücken/Wolof/physischer Druck). Nächster vorgeschlagener Schritt10.5 Gehälter: zunächst Anforderungen, keine Implementierung automatisch beauftragt. Kein Staging/Commit durch Agenten.
