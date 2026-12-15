# JobFlow – Frontend-Kontext für Codex

Stand: 15. Dezember 2026 | Sprache der Zusammenarbeit: Deutsch | Code und Testnamen: Englisch.


## 09.5.3 – Manuell abgenommen und genehmigt (15. Dezember 2026)

Der Nutzer bestätigt ausdrücklich: „Alles funktioniert korrekt. 09.5.3 ist genehmigt.“ Damit sind Zahlungseingabe (Teil-/Restzahlung mit Methode, Referenz und Bestätigung), Zahlungsjournal sowie aktueller Rechnungs-/PDF-Stand im implementierten UI-Umfang manuell akzeptiert. Frühere offene09.5.3-Abnahmenotizen sind historische Zwischenstände. Backend09.5.2/V21/V22 bleibt akzeptiert.

Letzte tatsächliche automatische Nachweise: Frontend1205/1205 Tests in44 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; bekannte lazy-pako-Warnung bleibt. Backend479/479 aus09.5.2/V22 wurde für die reine Frontend-/Dokumentationsänderung nicht erneut ausgeführt. Nutzerbestätigung ist keine zusätzliche agentenseitige Live-End-to-End-, Providertransfer-, Versand- oder Druckprüfung.

Beide context.md und AGENTS.md, README/HELP und betroffene Zahlungs-/Rechnungsdokumentation aktualisiert. Diese Abnahmeänderung betrifft nur Markdown, daher keine neuen Anwendungstests. Englische Git-Befehle für Frontend-Implementierung und separaten Backend-Dokumentationsabgleich bereitgestellt; kein Staging/Commit durch den Agenten. Ignoriertes HELP sowie zusätzliche Illustrationen und public/images/jobs/README.md bleiben außerhalb der vorgeschlagenen Commits.

Nächster vorgeschlagener Schritt09.5.4: begründete Fehlbuchungsrücknahme und echte Erstattung im Frontend, mit vorhandenen Backend-Regeln für Preisreduzierung beziehungsweise Auftragsstorno, Ursprungsbezug, Bestätigung, Idempotenz und frischer Rechnungs-/Journal-/PDF-Verifikation. Noch keine Implementierung dieses nächsten Schritts allein durch die Abnahme autorisiert.

## 09.5.3 – Zahlungen und Journal im Frontend implementiert (15. Dezember 2026)

Nutzer hat09.5.3 ausdrücklich beauftragt. Auf der bestehenden ADMIN/MANAGER-Rechnungsdetailseite ist jetzt die Zahlungserfassung verfügbar: positiver Teilbetrag oder gesamter offener Rest, CASH/ORANGE_MONEY/WAVE mit ausdrücklicher Auswahl, optionale Transaktionsreferenz, Validierung und abschließende Bestätigung des tatsächlich erhaltenen Geldes. Expected-Summe/Nettobezahlt/Revision/paymentVersion stammen automatisch aus der aktuellen Rechnung. Kein Legacy-PUT paid:true für neue Zahlungen; kein zweiter Rechnungserstellungsaufruf.

Zahlungsjournal auf ausdrückliches „Zahlungsjournal anzeigen“ mit zehn Einträgen pro Seite, Datenprüfung, Laden/Leer/Fehler/Neuladen und Pagination. Anzeige aller vier Buchungsarten, tatsächlicher Erfasser, Gerätezeit, Methode, Originalbezug und Grund/Referenz. Historische Bestandsübernahmen und unbekannte Methoden bleiben erkennbar; keine erfundene Bargeld-/Kassiererhistorie. Nach geprüfter Buchung wird Journal geöffnet/aktualisiert und die letzte vorhandene Seite geladen.

PaymentSubmissionService hält genau einen sitzungsgebundenen, eingefrorenen Zahlungsbefehl im Speicher: serialisierter Körper, UUID, Rechnung und bestätigte Werte. Route-/Komponentenwechsel verwerfen weder POST noch ungeklärtes Ergebnis; auf anderer Rechnung führt ein Hinweis zurück zum betroffenen Vorgang. Kein localStorage/sessionStorage und keine Schlüssel oder Körper in URL/Logs. Logout/Identitäts-/Rechte-/Sitzungswechsel versteckt/entfernt den Vorgang und bricht die Requests ab; kein Logout-Navigationsfang. Browser-Neuladen/Schließen fordert bei ungeklärtem Vorgang eine native Warnung an; nach tatsächlich erfolgtem Reload ist der Speicher verloren, keine sitzungsübergreifende Wiederaufnahme versprochen.

Erfolg wird erst nach geprüfter Zahlungsantwort (Rechnung, Betrag, Methode, tatsächlicher Account, bestätigte Versionen) und frischem Rechnungs-GET freigegeben. Ursprünglicher Rechnungs-Ersteller ist kein Kassiereridentitätsnachweis. Bei Transport-/Serverfehler oder unpassender Antwort bleibt Ergebnis unklar; nur bewusste Wiederholung desselben Körpers/Schlüssels. Bereits bestätigte Buchung mit fehlgeschlagenem Verifikationslesen führt ausschließlich zu erneutem GET. Bekannte Ablehnung wird nach Lesen nicht als Erfolg ausgegeben; ein vorher unklarer Versuch bleibt auch bei späterer Ablehnung unklar. Erst nach Abschluss/Quittierung darf ein neuer Befehl entstehen.

Auf Rechnungsdetailseiten während ungeklärter Zahlungsaktionen keine weitere nachträgliche Zahlung, Statusmutation oder Kundenweitergabe/PDF. Die bestehende eigenständige Auftragsannahme ist unverändert. Während unklarer Statusmutation keine Zahlungseingabe. Vorhandene PDFs verschwinden beim Zahlungsbeginn; danach nur frisch geladene Rechnung weitergeben/neu generieren. Überlappende alte Detail-Reads werden bei verifizierter Rechnung abgebrochen; ein bereits beobachteter höherer Zahlungs-/Revisionsstand wird nicht von einer älteren Verifikationsantwort überschrieben. Ein veränderter Saldo allein beweist keine Zuordnung zu einem unbestätigten Zahlungsbefehl.

Prüfstand: Frontend1205/1205 Tests in44 Dateien erfolgreich (100 neue Fälle gegenüber Ausgangsstand1105), beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Bekannte pako-CommonJS-Optimierungswarnung bleibt im lazy PDF-Bereich. Backend unverändert, letzte tatsächlich ausgeführte Backend-Regression479/479 aus09.5.2/V22 bleibt bestehen und wurde hier nicht erneut ausgeführt. Keine Migration, keine normale Datenbankmutation, keine echten Zahlungen/Providertransfers oder Versand-/Druckaktionen durch den Agenten. HTTP/PDF/Viewer in den neuen UI-Abläufen sind Testdoubles; keine neue Live-End-to-End-/Druckbehauptung.

Beide context/AGENTS, README/HELP sowie betroffene Zahlungs-/Rechnungsdokumentation gepflegt. Anleitung in Frontend docs/payment-ui.md. Manuelle Abnahme09.5.3 offen: Rollen, Teil-/Restzahlung, Journal, Ablehnung/unklares Ergebnis, Navigation, frische Rechnung/PDF. Zusätzliche Illustrationen/-README unverändert separat; kein Staging/Commit. Rücknahme- und Erstattungsbuttons bleiben bewusst der nächste überschaubare Frontend-Schritt; das akzeptierte Backend und die bisherigen Postman-Möglichkeiten bleiben erhalten.

## 09.5.2 – Manuell abgenommen und genehmigt (14. Dezember 2026)

Der Nutzer hat nach der begleiteten Postman-Abnahme ausdrücklich „genehmigt“ bestätigt. Damit ist09.5.2 im implementierten Backend-Umfang einschließlich Teil-/Restzahlungen, Journal, Fehlbuchungsrücknahme, Preisreduzierung mit Erstattung sowie Storno mit Rückzahlung manuell akzeptiert. Die während der Abnahme aufgetretenen Konflikte waren veraltete expected-Werte im vorbereiteten Befehl; erfolgreiche Rücknahme und fortgesetzte API-Nutzung wurden vom Nutzer gemeldet bzw. mit Antworten gezeigt. Keine personenbezogenen Abnahmedaten oder Schlüssel in die Dokumentation übernehmen.

Abnahme ist Nutzerbestätigung, kein zusätzlicher vom Agenten ausgeführter Postman-/Browser-End-to-End-Test. Keine pauschale Einzelbestätigung aller Rollen, Kanäle, physischen Drucker oder echten Providertransfers daraus ableiten. V21/V22-Korrektur bleibt enthalten; kein Flyway repair und keine History-Manipulation. Der Agent hat die Anwendung während der Abnahme nicht selbst migriert oder Zahlungen ausgeführt.

Letzte tatsächlich ausgeführte Prüfungen: Backend clean test479/479 in37 Klassen ohne Fehler/Skips, inklusive originaler V21 → V22, Migration, PostgreSQL-Overlap und Rollback. Frontend1105/1105 in40 Dateien sowie beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; bekannte pako-Warnung bleibt. Diese Abnahmepflege ändert nur Markdown und löst keine erneuten Anwendungstests aus.

Beide context.md/AGENTS.md, Frontend README und betroffene Rechnungsdokumentation, Backend HELP (weiter ignoriert), Zahlungsdokumente und Postman-Anleitung auf akzeptierten Stand gebracht. Kein Staging oder Commit durch den Agenten; englische Git-Befehle für zwei getrennte Repository-Commits werden bereitgestellt. Zusätzliche unregistrierte Illustrationen und public/images/jobs/README.md bleiben separat. Ältere „Abnahme offen“-Abschnitte unten sind historische Zwischenstände.

Nächster vorgeschlagener Schritt09.5.3: Zahlungsbedienung im Frontend zunächst mit Teil-/Restzahlung, Zahlungsart, Bestätigung, Journal, festem Befehlsbeleg und frischem Rechnungs-/PDF-Stand. Rücknahme-/Erstattungsbedienung danach als überschaubarer weiterer Schritt. Noch keine zusätzlichen Frontend-Schreibaktionen allein durch die Backend-Abnahme autorisiert.

## 09.5.2 – Flyway-Startfehler V21 korrigiert (14. Dezember 2026)

Nutzerlog meldet für V21 angewendet1401927529 gegenüber lokal-1643742156. Vergleich mit dem ursprünglichen SQL beweist: Nachträglich ergänztes `reason IS NOT NULL` änderte die Prüfsumme. V21 wurde auf exakt die bereits angewendete Originalfassung mit1401927529 zurückgestellt; zusätzliche Pflichtgrundprüfung liegt jetzt in V22__require_payment_counterentry_reason.sql. Kein Flyway repair, keine History-Manipulation, keine deaktivierte Validierung und keine Löschung von Zahlungsdaten. V22 lehnt vorhandene inkonsistente Gegenbuchungen ausdrücklich ab, statt Gründe zu erfinden.

PostgreSQL-Testprofil verwendet nun das eigene Schema jobflow_regression innerhalb jobflow_test. Die zuvor mit der zwischenzeitlichen V21-Fassung migrierte public-Testhistorie bleibt unangetastet. Die H2-Profile und Anwendungskonfiguration bleiben unverändert. Migrationsprüfung durchläuft V20 → originale V21 mit explizit geprüfter1401927529 → V22 und prüft Saldenübernahme, unveränderliche Originale und Ablehnung fehlender Gründe.

Prüfstand: Backend clean test479/479 in37 Klassen erfolgreich, keine Fehler/Fehlschläge/Skips, einschließlich originaler V21 → V22. Keine Frontend-Codeänderung; letzter tatsächlicher Stand1105 Tests plus beide TypeScript-Prüfungen/Build gilt unverändert, nicht erneut ausgeführt. Manuelle Backend-Abnahme weiter offen. Nutzer soll Backend vollständig beenden und erneut starten; erwartet: V21 validiert, V22 migriert. Kein bestätigter erfolgreicher Neustart der Nutzeranwendung durch den Agenten. Die Ziel-Datenbank des eingefügten Logs ist daraus nicht bestimmt. Beide context/AGENTS sowie README/HELP und betroffene Zahlungs-/Abnahmedokumentation gepflegt; kein Staging/Commit.

## 09.5.2 – Backend-Zahlungsjournal implementiert, manuelle Abnahme offen (14. Dezember 2026)

Nutzer hat nach Erklärung Optionen 2 und 3 bestätigt und die Umsetzung beauftragt. Implementiert: ADMIN/MANAGER-only Journal, freie Teil-/Restzahlung mit CASH/ORANGE_MONEY/WAVE, vollständige Fehlbuchungsrücknahme einer unberührten Zahlung und begründete echte Erstattung. Bei nicht stornierter Rechnung verbindet Refund eine gleich große Preisreduzierung mit der Rückzahlung: ursprüngliche Revision erhalten, amountReduction erhöht, Summe und Nettobezahlt reduziert, keine neue Forderung auf den erlassenen Betrag. Ein bereits vorher offener Rest bleibt bestehen. Bei storniertem Auftrag bleibt der Rest null, historische Summe unverändert; Nettobezahlt zeigt noch nicht zurückgezahltes Geld.

Neue Endpunkte GET/POST /api/invoices/{id}/payments sowie POST /{paymentId}/reversals und /refunds. Neue Mutationen mit accountbezogenem UUID-Idempotency-Key, normalisiertem Fingerprint und stabilem Originalbeleg. Erwartete Summe, bezahlter Betrag, Rechnungsrevision und paymentVersion unter aktueller Auftrag-/Rechnungssperre prüfen. Sperrfolge Zahlungsschlüssel-Stripe → Auftrag → Rechnung; alle Buchungsgrenzen unter derselben Rechnungssperre. Journal, Salden, Preisreduzierung, Revision, Audit und Befehlsbeleg committen/rollen gemeinsam zurück. Keine universelle Deadlockfreiheit oder automatische Schreibwiederholung behaupten.

V21 ergänzt Tabellen, Zahlungsversion und Preisreduzierung; bestehende positive Salden als OPENING_BALANCE/UNSPECIFIED/UNKNOWN_LEGACY_ACTOR übernehmen, bekannte alte paidAt gesondert erhalten. Keine erfundenen historischen Methoden oder Kassierer. Alte Sofortzahlung und PUT paid:true schreiben Journal (INTAKE/LEGACY_API, Methode UNSPECIFIED); Intake-Fingerprints/Receipts unverändert. Der alte PUT selbst erhält keinen neuen Schlüssel-/Bestätigungsvertrag. Neue manuelle Eingänge/Refunds verbieten UNSPECIFIED, Legacy-Rücknahme behält ursprüngliche Methode. Originalbuchungen unveränderlich, keine Update/Delete-API; PostgreSQL-Trigger blockiert UPDATE.

Frontend nur zur Vertragskompatibilität erweitert: optionale additive Felder lesen/validieren, Preisreduzierung in Rechnung, Kundentext und echten 80mm/A6-PDFs anzeigen. Noch keine neuen Zahlungsformulare oder Journalansicht. Tatsächlicher PDF-Renderer erzeugte zwei synthetische Belege; Poppler-Bilder visuell geprüft, pypdf prüfte eine Seite, Breiten und Reduzierung/Endbeträge. Fehlendes Minuszeichen und unnötiger Bon-Seitenumbruch dabei korrigiert. Artefakte unter ignoriertem output/pdf; keine echte Nachricht/kein Druckauftrag.

Automatische Prüfung: Backend clean test479/479 in37 Klassen, keine Fehler/Fehlschläge/Skips. Frontend1105/1105 in40 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; bekannte pako-CommonJS-Warnung bleibt auf lazy PDF beschränkt. Neue Backend-Fälle:27 Integrationstests,5 echte PostgreSQL-Overlap-Szenarien (Lock-Wartezustand per pg_stat_activity geprüft),1 Fehler-nach-Buchung-Rollbacktest,1 Migrationsprüfung. Postman-Struktur/Skripte lokal geprüft, insbesondere feste Körper/Schlüssel/Ziel-IDs bei erneutem Prepare; keine echten Postman-Aufrufe.

Neue Anleitung: Backend docs/payment-api.md und docs/payment-acceptance.md; Collection postman/JobFlow-09.5.2-payments.postman_collection.json. Manuelle Abnahme offen: Teilzahlung/Replay, Fehlbuchungsrücknahme, Preisreduzierung plus Rückzahlung, Auftragsstorno plus Rückzahlung, Rollen/Ablehnungen sowie frische Browser-/PDF-Anzeige. Nur jobflow_test und temporäre Migrationstest-Schemas darin geändert; normale Anwendungsdatenbank nicht gestartet/migriert/verändert. Keine reale Geldbewegung, kein Staging/Commit. Beide context/AGENTS sowie README/HELP, Zahlungs-/Postman- und betroffene Frontend-Dokumentation gepflegt. Zusätzliche Illustrationassets/-README bleiben unverändert separat. Nach Backend-Abnahme Zahlungsbedienung im Frontend als eigenen Schritt ergänzen.

## 09.5.2 – Rollen und Zahlungsarten verbindlich geklärt (14. Dezember 2026)

Die strukturiert zugeordneten Antworten lösen die zuvor mehrdeutige „2.“ auf: Rollenfrage Option2 = ausschließlich ADMIN/MANAGER für sämtliche Zahlungsaktionen; ACCOUNTING/EMPLOYEE/CUSTOMER bleiben ohne Zahlungs-Schreibrechte. Zahlungsarten ausdrücklich Bargeld, Orange Money und Wave. Frage zur Trennung Fehlbuchung/echter Rückzahlung Option1 = beide Vorgänge getrennt mit erhaltenen Originalbuchungen und begründeten Gegenbuchungen; zunächst Dokumentation außerhalb der App erfolgter Geldflüsse, keine automatische Providertransaktion.

Konkrete Backend-Grundlage/Vertrag im Entwurf docs/payment-journal-plan.md mit CASH, ORANGE_MONEY, WAVE, explizitem Betrag und erwartetem Rechnungs-/Zahlungsstand, serverseitigem Erfasser, eigener Journal-/Idempotenzspur und allen bisherigen Zahlungsentrypoints ausgearbeitet. Bestehende unbekannte Zahlungsarten nicht als Bargeld erfinden; erkennbare Bestandsübernahme statt künstlicher Historie. Zahlungsjournal auch bei GET gezielt intern schützen, da generische bisherige Invoice-GET-Regel Kundenbesitz-Leser erlaubt.

Noch erforderliche Fachentscheidung: echte Erstattung mindert nur netto bezahlten Betrag (und öffnet bei unveränderter Rechnung einen Rest), mindert gleichzeitig die Rechnungssumme oder zunächst nur bei stornierter Rechnung? Diese eine offene Frage wurde erneut selbständig gestellt; keine Rollen-/Methodenentscheidung nochmals eingefordert. Die abhängige Refund-/Rechnungslogik bleibt bis zur Antwort unimplementiert. Kein unbeabsichtigtes Rechnungsminus, kein ungewollt wieder offener Kundenrest.

Beide context/AGENTS sowie README/HELP und Zahlungsentwurf aktualisiert. Noch keine produktiven Buchungs-Endpunkte, Migration oder Berechtigungsänderung, keine neuen Tests/Zahlungen/Rückzahlungen/normalen Datenbankmutationen. Letzter gezielter Teststand43/43 aus09.5.1, vorherige Gesamtstände Backend445/Frontend1098 unverändert. Kein Staging/Commit. Nach Festlegung der Rückzahlungswirkung die bestätigte Backend-Grundlage und zusammenhängenden Invarianten implementieren; aktuelle Planung ist kein behaupteter fertiger Buchungsservice.

## 09.5.2 – Zahlungsausbau beauftragt, Buchungsregeln in Abstimmung (14. Dezember 2026)

Nutzer möchte freie Teilzahlungen, Rücknahme/Erstattung und Journal mit Zahlungsart ergänzen. Konkreter Entwurf in Backend docs/payment-journal-plan.md. Noch keine produktive Implementierung: Rollen, Zahlungsarten, Trennung Fehlbuchung/Rückzahlung und deren Wirkung auf die Rechnung sind offen. Antwort „2.“ ist bei mehreren offenen Fragen mehrdeutig; eindeutige Zuordnung wurde angefragt, nicht als Berechtigungsfreigabe interpretiert.

Unabhängig vorbereitet: unveränderliche Originalbuchungen mit verknüpften Gegenbuchungen, echte Erfasseridentität statt Rechnungsersteller, Transaktions-/Idempotenz-/Betragsbestätigungsschutz, Vermeidung von Überzahlung/Mehrfach-Erstattung, saubere Bestandsübernahme und Einbeziehung von PUT paid:true sowie Sofortzahlung bei Aufnahme. Neue Migration erst nach Festlegung, V1–V20 unverändert. Keine externen Zahlungsanbieter oder automatischen Geldtransfers implizit beauftragt.

Wichtige fachliche Rückfrage:100er Rechnung voll bezahlt,20 erstattet -> bei unveränderter Rechnung wieder20 offen; alternativ Rechnung mindern oder Erstattung zunächst nur für stornierte Rechnungen. Keine solche Regel ungefragt implementieren. Originalzahlungen bleiben nachvollziehbar, es wird kein Finanzdatensatz einfach gelöscht.

Beide context/AGENTS und README/HELP sowie Zahlungs-Prüfbericht aktualisiert. Dokumentations-/Planungsarbeit ohne Code-/Schema-/Rollenänderung, neue Tests, normale Datenbankmutation, Zahlung/Rücktransfer, Staging oder Commit. Letzter gezielter Teststand43/43 aus09.5.1, vorherige Gesamtstände Backend445 und Frontend1098 nicht wiederholt. Vorhandene Änderungen und Zusatzbilder erhalten. Nach eindeutigen Antworten konkrete Backend-Grundlage umsetzen, anschließend Frontend und manuelle Abnahme im schrittweisen Ablauf.

## 09.5.1 – Bestehenden Zahlungs-Vertrag geprüft (14. Dezember 2026)

Vom Nutzer ausdrücklich als Backend-Prüfung beauftragt. Detaillierter Bericht: Backend docs/payment-contract.md. Keine neue Zahlungsfunktion/Schema-/Berechtigungsänderung implementiert.

- Bestehend: PUT /api/invoices/{invoiceId}, nur {"paid":true}, ADMIN/MANAGER. Vollständiger Ausgleich des aktuellen Restbetrags; amountPaid=aktueller Gesamtbetrag, paidAt=Serverzeit, generischer PAID-Auditeintrag. EMPLOYEE/ACCOUNTING/CUSTOMER dürfen nicht schreiben. Zahlung dokumentiert erhaltene Mittel; keine Zahlungsanbieter-/Geldeinzugsintegration.
- Im unveränderten bereits bezahlten Zustand keine erneute Datum-/PAID-Änderung. Kein requestbezogener Zahlungs-Idempotenzschlüssel. paid=false abgewiesen, stornierte/archivierte Rechnungen gesperrt. Fertig/Abgeholt sind im Zahlungspfad keine zusätzliche Sperre. Nullrechnung kann aus0/0 bereits bezahlt sein.
- @Transactional + pessimistische Rechnungszeilensperre, Datenbankgrenze0<=amountPaid<=totalAmount, Preisreduzierung unter erhaltene Zahlung rollback. Teilstände können vorhanden sein (z.B. Preiserhöhung nach Vollzahlung), aber keine API für frei buchbare Teilbeträge. Kein Einzelzahlungsjournal/Zahlungsart-/Refund-Vertrag; creator/employeeName ist nicht der spätere Zahlungskassierer. Auditevent besitzt Akteur/Zeit, aber keine Betrags-/Methodendetails.
- Konkrete Lücke vor sicherer UI: paid:true bestätigt keinen Betrag/alten Zahlungsstand. Bei zwischenzeitlicher Korrektur von500 auf700 kann der Server700 als vollständig bezahlt markieren. Keine erwartete Summe/Version im Request; revision ist keine automatische Zahlungs-@Version. Schutz gegen veraltete Betragsbestätigung und spezielle Konkurrenzfälle vor Implementierung festlegen.
- Vorhandene Antwortfelder amountTotal/amountPaid/balance/paid/paidAt können Detail/Liste/neu erzeugtes PDF versorgen. Nach Mutation frisch lesen und alte PDFs verwerfen; ungewissen Ausgang nicht automatisch wiederholen.

Tatsächlich geprüft: Code/DTO/Controller/Security/Repository/Migration/Audit und vorhandene Tests inspiziert. AssignmentIntakeIntegrationTest gezielt erneut43/43 erfolgreich, keine Fehler/Skips, dedizierte PostgreSQL-Testdatenbank. Keine neuen Tests, normale Datenbankmutation oder Postman-/Live-Browserprüfung. Separate Integrity-Tests und volle Regression hier nicht erneut ausgeführt; letzter Gesamtstand Backend445/445 und Frontend1098/TypeScript/Build aus09.4.6. Beide context/AGENTS und README/HELP sowie betroffene Postman-Dokumentation aktualisiert. Kein Staging/Commit; Zusatzbilder unangetastet.

Nächster Schritt zur Nutzerentscheidung: zunächst Vollausgleich mit bisherigen ADMIN/MANAGER-Rollen und serverseitig abgesicherter Betragsbestätigung oder sofort zusätzliche Teilzahlung/Anzahlung? Rollen (inklusive eventuell ACCOUNTING), Zahlungsarten/Einzelbuchung und Wiederholungs-/Nebenläufigkeitsschutz separat vereinbaren. Noch keine Umsetzung von09.5.2 beauftragt.

## Kapitel 09.4 abgeschlossen – Integrationsfreigabe (14. Dezember 2026)

Nach erfolgreichem Prüfbericht09.4.6 bestätigt der Nutzer „Perfekt nach dem commit können wir weiter machen. was kommt nächst“. Damit ist der Integrationsabschluss freigegeben und Kapitel09.4 im vereinbarten Rechnungsumfang abgeschlossen. Bisherige Einzelabnahmen gelten weiter. Keine darüber hinausgehende reale Zustellung/physische Druckprüfung durch den Agenten behauptet.

Dokumentationsnachtrag ohne neue Tests. Letzter tatsächlicher Stand: Frontend1098/1098 in40 Dateien, beide TypeScript-Prüfungen/Build erfolgreich (bekannte pako-Optimierungswarnung), Backend clean test445/445 in34 Klassen ohne Fehler/Skips. Beide context/AGENTS, README/HELP sowie Integrations-/Sharing-/Postman-Dokumentation gepflegt. Kein Staging/Commit durch den Agenten; Nutzer erhält scoped Git-Befehle für den Integrationsnachweis und Dokumentation. Zusatzbilder/-README bleiben separat.

Nach dem Nutzer-Commit vorgeschlagen: 09.5.1 – Anforderungen und bestehenden Backend-Vertrag der nachträglichen Zahlungsverwaltung prüfen. Ziel: offene Rechnungen später bezahlen, anschließend Beträge/Status in Details, Liste und neu erstelltem PDF aktuell anzeigen. Vor Implementierung klären, ob nur vollständige Restzahlung oder auch Teilzahlungen, welche Rollen kassieren dürfen und wie Doppelbuchung/Überzahlung/ungewisse Antworten geschützt werden. Keine Zahlungs-/Berechtigungsänderung allein durch die Kapitelabschlussfreigabe beauftragt. Kein automatischer Provider- oder Kundenzugangsausbau.

## 09.4.6 – Integration und technischer Rechnungsabschluss (14. Dezember 2026)

Der Nutzer hat „Ok, machen wir es“ für die zuvor beschriebenen Integrations-/Abschlussprüfungen beauftragt. Technischer Abschluss erfolgreich; 09.4.1–09.4.5 bleiben im implementierten Umfang vom Nutzer abgenommen. Die abschließende Bestätigung des Integrationsnachweises 09.4.6 steht noch aus. Keine neue Produktfunktion, Berechtigung, API oder Schemaänderung.

- Zwei neue durchgehende App-Integrationstests (je ADMIN/MANAGER) verbinden Aufnahme mit genau einem atomaren Assignment-POST, frischer Rechnung, OPEN -> IN_PROGRESS -> COMPLETED, kundenbezogener Fertigmeldung samt Mitarbeitername/Beträgen, PDF-Erstellung 80 mm und A6, bewusster Papieroption und COLLECTED. Zahlungen/Rest unverändert; nach Abholung keine Ready-Aktion oder alte PDF-Datei. Zurück zur frisch geladenen Liste sowie Logout/Neuanmeldung erhalten keine alten Blob-Dateien. Beide Tests verwenden echte Angular-App/Router/Guards/Auth/Interceptor, aber simuliertes HTTP und einen PDF-Service-Testdouble; PDF-Viewer gemockt. Kein Browser-gegen-Live-Backend-End-to-End-Nachweis und kein echter Versand/Druck.
- Vorhandene Rollen-/Eigentümer-/Fehler-/Sitzungs-/Paginationstests bleiben erhalten. Backend-Leserollen, Kundenbesitzprüfung und bisheriger Statusablauf unverändert. Automatisierte Tests decken Geschäftsregeln/Transaktionen/Idempotenz, Locks/Rollbacks/Parallelität und Abfragezahlgrenzen auf dedizierten Testdatenbanken ab.
- Tatsächlich erneut ausgeführt: Frontend-Baseline 1096/1096; abschließend 1098/1098 Tests in40 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Bekannte pako/CommonJS-Optimierungswarnung im lazy PDF-Pfad unverändert. Backend Maven offline clean test:445/445 in34 Klassen, keine Fehler oder übersprungenen Tests. Keine normale Anwendungsdatenbank verwendet.
- Bereits mit der tatsächlichen Generatorfunktion erzeugte kurze Muster/mehrseitige Stress-PDFs erneut mit pypdf/pdfplumber strukturell geprüft: Text, Ränder, Seitenformat/-zahlen und zusammenhängende Summen. Kurze Formate jeweils1 Seite, Stressbelege4 schmale/6 A6-Seiten. Frühere visuelle Poppler-Prüfung aus09.4.5 bleibt gültig; in09.4.6 keine neue Generator-/Layoutänderung und keine zusätzliche Live-Druck-/Dateiversandbehauptung.
- Neue Prüfmatrix/kurze Abschlusscheckliste unter Frontend docs/invoice-integration.md. Beide context/AGENTS sowie README/HELP und betroffene Beleg-/Postman-Dokumentation abgeglichen. Keine Codeänderung außerhalb der ergänzten Frontend-Tests; keine Migration, normale Datenbankmutation, Staging oder Commit. Zu Beginn waren die früheren Rechnungsänderungen bereits im Git-Stand; separat vorhandene Zusatzbilder/-README unverändert erhalten. Keine Suche, Zahlungsverwaltung, Stornobedienung oder automatische Provideranbindung hinzugefügt.

Nächster Schritt: Abschlussnachweis 09.4.6 vom Nutzer bestätigen lassen, dann Kapitel09.4 im vereinbarten Umfang schließen und scoped Commit-Befehle geben. Danach Anforderungen für nachträgliche Zahlungsverwaltung separat festlegen. Die bereits erteilten Einzelabnahmen gelten weiter; keine erneute komplette Abnahme sämtlicher Einzelsteps verlangt. Physischer Druck und tatsächliche Zustellung wurden vom Agenten nicht nachgewiesen.

## Aktueller Rechnungsumfang vom Nutzer abgenommen (14. Dezember 2026)

Der Nutzer bestätigt nach den Ergänzungen und den kleinen PDF-Mustern „alles ist gut läuft perfekt“. Damit ist der aktuelle integrierte Rechnungsumfang 09.4.3–09.4.5 (Termine/Datum/Abholstatus, digitaler Beleg/manuelle Fertigmeldung/Papier-Fallback und echte PDFs in80 mm/A6) vom Nutzer abgenommen; 09.4.2 war bereits ausdrücklich abgenommen. Dies ist Nutzer-Evidenz. Daraus keine separat beobachtete Zustellung jeder Ziel-App oder tatsächlich erfolgten physischen Druck ableiten. Frühere offene Abnahmehinweise unten sind historische Stände.

Beide context/AGENTS, README/HELP und betroffene Beleg-/Postman-Dokumentation abgeglichen. Reiner Dokumentationsnachtrag ohne neue Tests: letzter Frontend-Stand 1096/1096 Tests in40 Dateien, beide TypeScript-Prüfungen und Produktionsbuild; tatsächliche synthetische PDF-Render-/Text-/Bounds-Prüfung erfolgreich. Bekannte pako/CommonJS-Optimierungswarnung unverändert. Backend letzter tatsächlicher clean-test-Stand445/445 in34 Klassen aus09.4.3; für PDF-Schritte nicht erneut ausgeführt. Keine weitere Datenbankmutation, Nachricht, Druckaktion, Staging oder Commit durch den Agenten.

Git-Lage: akzeptierte Liste und Rechnungs-/PDF-Ergänzungen sind noch im Arbeitsbaum. Ein scoped Frontend-Commit umfasst diese vorhandenen akzeptierten Änderungen samt PDF-Abhängigkeiten, Fonts/Lizenz und Dokumentation; ein Backend-Commit umfasst Fristregel, zusätzliche Rechnungsfelder/Fetch und Tests/Dokumentation. Vorbereitete Zusatzbilder und deren README bleiben außerhalb dieser Commits. HELP ist weiter ignoriert, PDF-Muster/Zwischenartefakte bleiben ignoriert. Nutzer führt die Befehle aus.

Nächster Schritt: nach Nutzer-Commit einen möglichen abschließenden Integrations-/Kapitelabschluss von09.4 abstimmen. Keine automatische Suche, Zahlung, Stornierung, Provideranbindung oder Bildregistrierung durch diese Abnahme genehmigt.

## 09.4.5 – Echte PDF-Belege in 80 mm und A6 (14. Dezember 2026)

Nutzer verlangt schön formatierte PDFs zum digitalen Versenden und kleine Papierformate; A4 ausdrücklich abgelehnt. Nach Auswahl „3“ beide Formate umgesetzt: 80-mm-Kassenbon mit bedarfsgerechter Länge und A6 (105 x 148 mm). Vorhandener normaler Tintenstrahl-/Laserdrucker bekannt, konkretes Modell und Kleinpapier-Unterstützung unbekannt. Keine Garantie einer bestimmten physischen Papiergröße ohne passenden Treiber/Papier. Keine Geschäftsanschrift/-marke erfunden; gewünschter Inhalt weiterhin Leistungen, Summen, bezahlt/Rest plus bestehende Nummer/Datum/Termin und Mitarbeitername.

- „PDF- und Druckformat“ wählt ausschließlich bon80 oder a6. „PDF erstellen“ generiert nach explizitem Klick eine echte PDF-Datei lokal aus der aktuellen validierten Rechnung. Digital zuerst. Kein A4-Blatt als Hintergrund, kein Screenshot der Verwaltungsseite und keine Textdatei mit PDF-Endung.
- Neue pdf-lib/@pdf-lib/fontkit-Abhängigkeiten dienen der konkreten PDF-Funktion und werden per dynamischem Import erst bei Erstellung geladen. Unveränderte Noto Sans Regular/Bold als lokale TrueType-Dateien mit SIL-OFL-Lizenz eingebettet/subgesetzt; keine Kundenangaben oder Fonts an externe Renderingdienste übertragen. Lokaler Font-Ladevorgang ist abbrechbar, Ergebnis an Rechnung/Format/Sitzung gebunden. Kein neuer Backend-Endpunkt oder persistenter Dokumentenspeicher.
- Ruhiges Beleglayout: klare Nummer/Datum/Kunde/Ersteller, hervorgehobener Termin/Status, Leistungen mit Menge x Einzelpreis und rechts ausgerichteten Beträgen, getrennte Summe/bezahlt/Rest und Seitenzahlen. Lange Texte umbrechen statt abschneiden; Leistungen und Summen nach Möglichkeit zusammenhalten. A6 hat feste Seitengröße, 80-mm-Seiten passen ihre Länge an (lange Belege auf mehrere schmale PDF-Seiten verteilt, letzte Seite gekürzt). Null-/Storno-/Abholzustand aus vorhandenen Serverdaten; keine Steuer-/Preisregeln hinzugefügt.
- „PDF herunterladen“ liefert eine echte application/pdf-Datei mit sicherem Dateinamen. „PDF als Datei teilen“ prüft navigator.canShare({files}) und übergibt das echte File erst auf eigenen Klick an navigator.share. Erstellung und Weitergabe getrennt, damit der Teilen-Dialog eine aktuelle Nutzeraktion hat. Bei fehlender Dateifreigabe PDF herunterladen und selbst in E-Mail/WhatsApp/Telegram anhängen. Direkte mailto/WhatsApp/SMS-Links bleiben Nachrichtentext, behaupten keinen PDF-Anhang. Keine bestätigte Zustellung nach Dialogöffnung.
- Papier weiterhin erst über „Digital nicht möglich – Papierbeleg“. Nach PDF-Erstellung „PDF zum Drucken öffnen“: dieselbe bereits gestaltete Kleinformat-PDF im PDF-Viewer, dort bewusst drucken und passendes Papier/tatsächliche Größe 100 Prozent auswählen. Kein separater abweichender HTML-/A4-Ausdruck, kein automatischer Papierdruck. Falls neuer Tab blockiert oder Viewer fehlt, herunterladen und im PDF-Programm öffnen. Drucken/Teilen/Download nur aus aktuellem bestätigtem Zustand; alte Blob-URLs bei Formatwechsel/Destroy freigeben, asynchrone Ergebnisse nach Logout/Destroy ignorieren. Keine neuen Nachrichten/Druckaufträge durch den Agenten.

Prüfung: Baseline 1090/1090, abschließend 1096/1096 Tests in 40 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Build enthält die bekannte CommonJS-Optimierungswarnung zu pako aus dem nur bei PDF-Erstellung geladenen Fontkit; keine Fehler oder Budgeterhöhung. Neue/angepasste Tests für Formatwahl ohne A4, explizite Erstellung, echtes File-Sharing, Download-Fallback, gecachten Beleg/Formatwechsel/URL-Cleanup, Generierungsfehler, Abort/verspätete Ergebnisse, Doppelklick und PDF-Viewer statt window.print. App-Integration für den neuen Vorbereiten-/Druck-Fallback aktualisiert; Dateierzeugung dort gemockt, keine echten Empfänger.

Zusätzlich tatsächliche App-PDF-Generatorfunktion mit lokalen Fontbytes unter Node gebündelt und ausgeführt: zwei synthetische kurze Muster jeweils 1 Seite (80 x ca.155 mm; A6 exakt105 x148 mm), lange Stressbelege 4 bzw.6 Seiten. PDF-Seiten mit Poppler gerendert und Muster sowie letzte Stressseiten visuell geprüft; mit pypdf/pdfplumber Text, Seitenformate, Seitenzähler, gemeinsam platzierte Summen und Zeichen innerhalb der Seitenränder geprüft. Beim Kürzen wurde ein zuerst außerhalb liegender Footer korrigiert und danach erneut erfolgreich geprüft. Keine abgeschnittenen Zeichen im finalen Stand. Kein physischer Druck-/realer Geräte-Dateiversandnachweis.

Muster unter Frontend output/pdf/muster-rechnung-bon80.pdf und muster-rechnung-a6.pdf (synthetisch, über .gitignore ausgeschlossen). Zwischenartefakte unter ignoriertem tmp/pdfs. Font-Lizenz/Herkunft in public/fonts/noto-sans dokumentiert. Backend-Code für diesen Schritt unverändert; vorherige 445/445 nicht erneut ausgeführt. Keine Migration, normale Datenbankmutation, Staging oder Commit. Beide context/AGENTS sowie README/HELP und docs/invoice-sharing.md aktualisiert; ältere nicht committete Schritte und Zusatzbilder erhalten. Nutzerabnahmen 09.4.3–09.4.5 weiter offen.

### Manuelle Abnahme 09.4.5 (offen)

1. Aktuelle Rechnung öffnen, 80 mm wählen, „PDF erstellen“, herunterladen und in PDF-Viewer prüfen: Leistungen/Mengen, Gesamt/bezahlt/Rest, Termin und Ersteller; kleines tatsächliches PDF-Format statt A4. Anschließend A6 wählen: alte Datei wird nicht weiterverwendet, neu erstellen und Format105 x148 mm kontrollieren.
2. „PDF als Datei teilen“ auf unterstütztem Gerät: Ziel-App muss PDF-Anhang erhalten. Auf nicht unterstütztem Gerät Download-Fallback, Datei selbst anhängen. Nachrichtentext-Direktlinks sind weiterhin keine Anhänge; keine echten Kundennachrichten allein zur Prüfung versenden.
3. Digital nicht möglich -> PDF zum Drucken öffnen. Passendes kleines Papier/Format und 100 Prozent im Viewer/Treiber wählen. Für normalen Drucker vor Ort prüfen, ob A6 unterstützt wird; 80-mm-Endlos-/Sonderpapier nicht ohne passende Hardware/Treibereinstellung versprechen. Für reine UI-Prüfung Druckdialog abbrechen.

Nächster Schritt: visuelle und funktionale Nutzerabnahme, danach Git-Befehle. Kein Kapitelabschluss oder tatsächlicher Versand/Druck behauptet.

## 09.4.4 – Digitaler Kundenbeleg, Papier-Fallback und manuelle Fertigmeldung (14. Dezember 2026)

Der Nutzer konkretisiert: digital zuerst, manuelles Drucken erst wenn digital nicht möglich; bei Fertigstellung selbst eine Nachricht vorbereiten/abschicken können; zusätzlich Rechnungsersteller und Leistungen anzeigen. Diesen Umfang implementiert. Keine automatische Backend-Benachrichtigung und kein Versanddienst beauftragt/eingerichtet. Manuelle Abnahme 09.4.3 und 09.4.4 weiterhin offen, 09.4.2 bereits abgenommen.

- Neue InvoiceDelivery-Komponente unter den Rechnungsdetails, nur für aktuelle validierte ADMIN/MANAGER-Sitzung mit bestätigtem Rechnungs-/Auftragszustand. Bei laufender, ungewisser oder noch nicht frisch geprüfter abgelehnter Statusänderung ausgeblendet. Eigene Session-/Version-/Destroy-Prüfung für direkte Methoden und verspätete Browser-Promise-Ergebnisse. Keine zusätzliche HTTP-/Schreibfunktion, kein lokaler persistenter PII-Cache.
- Digitaler Rechnungsbeleg als sichtbarer, kopierbarer Vorschautext: Nummer/Datum, Kunde, Leistungen mit Menge/Positionsbetrag, Zwischensumme/Zuschlag/Gesamt, bereits bezahlt/Rest, voraussichtlich abholbar, tatsächlicher Auftrags-/Zahlungsstatus und „Erstellt von“. Letzteres verwendet den gespeicherten Rechnungs-/Annahmemitarbeiternamen employeeName; es wurde keine zusätzliche historische Auditidentität erfunden. Keine internen Auftrags-/Mitarbeiter-IDs, Revisionen oder internen localhost-/ADMIN-URLs in Kundenmitteilungen.
- Direkte E-Mail-Entwürfe (mailto) nur für verwendbare gespeicherte E-Mail, WhatsApp-Entwurf (wa.me) und SMS-Entwurf (sms:) nur für verwendbare internationale Telefonnummer. Text/Empfänger sind sicher kodiert, Header-/zusätzliche Empfänger nicht aus ungeprüften Werten konstruieren. Vor Übergabe zeigt die App Name/Telefon/E-Mail und den Nachrichtentext. Empfänger/Inhalt in der Ziel-App bestätigen. Es werden Textdaten übergeben, keine automatisch angehängte PDF-Datei erzeugt.
- „Telegram / Weitere Apps“ öffnet bei Unterstützung den nativen navigator.share-Dialog nur mit Titel und Text; welche Apps erscheinen hängt vom Gerät ab. Kein Fake-Telegram-Public-Link und keine interne URL. Wenn Teilen/Clipboard fehlt oder fehlschlägt, bleibt der Vorschautext manuell kopierbar. Eigenes Abbruch-/Fehlerfeedback, keine automatische Wiederholung und keine behauptete Zustellung nach App-/Dialogöffnung. Doppelte gleichzeitige Share/Copy-Aktionen gesperrt.
- „Fertigmeldung vorbereiten“ nur für bestätigtes COMPLETED und nicht stornierte Rechnung. Nachricht: „Ihr Auftrag ist abholbereit“, Nummer, Leistungen/Mengen/Beträge, Gesamt/bezahlt/Rest und Mitarbeitername. OPEN/IN_PROGRESS/COLLECTED/CANCELLED erhalten keine falsche Fertigmeldung. Keine automatische Nachricht durch den Statuswechsel, kein Zahlungs-/Abholstatus wird durch Teilen geändert. Mitarbeiter löst den digitalen Entwurf bewusst aus und versendet in der Ziel-App.
- Papier untergeordnete explizite Option „Digital nicht möglich – Papierbeleg“. Erst danach „Rechnung drucken“; window.print öffnet den Browserdruckdialog, keine automatische Druckerauswahl oder Druckbestätigung. Eigener print-only Kundenbeleg mit Nummer/Datum, Kunde, Mitarbeitername, Abholtermin/Status, Leistungen/Mengen/Einzelpreisen/Positionsbeträgen und Summen. Storno deutlich gekennzeichnet. Druck-CSS blendet Navigation, interne Rechnungsansicht und Verwaltungsbuttons aus; Tabellenkopf/Zeilen und Summen für Seitenumbrüche vorbereitet. Keine nicht vorhandene Geschäftsanschrift, Marke, Steuerregeln oder Preise aus Fotos erfunden. Papierformat/Drucker bestimmt der Browserdialog; physischer Druck und Drucklayout sind noch manuell abzunehmen.

Tatsächlich ausgeführt: Frontend-Baseline 1062/1062, abschließend 1090/1090 Tests in 40 Dateien (28 zusätzliche Fälle), beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Neue Pure-/DOM-Fälle für Beleginhalt, Creator/Leistungen, sichere Kanal-Links, fehlende Kontakte, Ready-Gating, Digital-vor-Papier, mocked window.print, Share-/Clipboard-Erfolg/Fehler/Abbruch, Doppelklick, Rollen/Logout/Destroy. App-/Router-/Auth-Integration mit simuliertem HTTP für digitale Vorschau, Fertigmeldung, Papier-Fallback und Ausblenden bei ungewisser Mutation. Kein echter App-Versand, Druckauftrag oder zusätzlicher Live-Browser-/Druckvorschau-Test. Backend-Code für 09.4.4 unverändert, vorherige 445/445 aus 09.4.3 nicht erneut ausgeführt. Keine neue Migration/Providerkosten/Konten/normalen Datenbankmutationen, Staging oder Commit. Beide context/AGENTS sowie README/HELP aktualisiert; Zusatzbilder und frühere nicht committete Arbeiten erhalten.

### Manuelle Abnahme 09.4.4 (offen)

1. Aktuelle Rechnung als ADMIN/MANAGER öffnen: Kundenbeleg-Vorschau mit Leistungen, Gesamt/bezahlt/Rest, Termin und „Erstellt von“ vergleichen. E-Mail-/WhatsApp-/SMS-Entwurf nur mit eigenen/synthetischen Kontakten prüfen; zum reinen UI-Test Versand in der Ziel-App nicht bestätigen. Native Geräte-Apps können fehlen; dann Text kopieren bzw. manuell markieren.
2. Bei bestätigtem Fertig-Status „Fertigmeldung vorbereiten“ wählen: Abholbereit-Text samt Nummer/Leistungen/Rest/Mitarbeiter sichtbar. Bei abgeholt/storniert kein Ready-Button. App meldet nicht fälschlich „gesendet“. Für tatsächlichen Kundenversand Empfänger bewusst prüfen und selbst bestätigen.
3. Erst „Digital nicht möglich – Papierbeleg“, dann „Rechnung drucken“: Druckvorschau zeigt ausschließlich Kundenbeleg, keine Navigation/Verwaltungsaktionen. Umbrüche mit vorhandenen längeren Testbelegen prüfen. Browserseitige Kopf-/Fußzeilen können separat im Dialog abgewählt werden. Druckdialog für die reine Abnahme abbrechen oder bei Bedarf selbst Papierdruck bestätigen; kein Drucknachweis durch den Agenten.

Nächster Schritt: Nutzerabnahme; später Geschäftsheader/echtes PDF oder automatische providerbasierte Fertigbenachrichtigung nur mit separat vereinbartem Umfang. Keine Desktop-Automation für Produktbenachrichtigungen.

## Kundenbeleg, Drucken/Teilen und Fertigmeldung angefragt (14. Dezember 2026)

Der Nutzer verlangt eine Papier-Druckmöglichkeit und das Weitergeben an Kunden über E-Mail bzw. Geräte-Chatapps (WhatsApp/Telegram). Zusätzlich möchte er eine Nachricht bei Fertigstellung und fragt, welche kundenrelevanten Informationen enthalten sein sollen. Noch kein neuer Code implementiert; zuerst Umfang/Inhalt abstimmen. Zwei konkrete Rückfragen sind gestellt: zuerst Drucken/manuelles Teilen versus sofort automatische Fertigmeldung; gewünschter Inhalt der Kundennachricht.

Backend-Inspektion: kein vorhandener JavaMailSender/SMTP-, SMS-, WhatsApp-/Telegram- oder Notification-Versanddienst gefunden. Manuelles Öffnen einer Geräte-App ist nicht automatischer Backend-Versand und nicht bestätigte Zustellung. Keine echte Nachricht/Druckauftrag durch den Agenten ausgelöst. 09.4.3-Termin-/Statusänderungen sind implementiert, ihre Nutzerabnahme weiterhin offen; vorhandene Arbeitsbaumänderungen erhalten.

Konkreter Entwurf zur Nutzerentscheidung:
- Kundenbeleg: Absender/Geschäftskontakt (noch nicht konkret angegeben), Kundenname, Rechnungsnummer/-datum, Leistungen/Mengen/Preise, Gesamt, bereits bezahlt, Rest, voraussichtlicher Abholtermin und tatsächlicher Abholbereitschaftsstatus. Keine internen Konto-/Mitarbeiter-IDs, Revisionen oder Bearbeitungsbuttons auf dem Papier. Keine neuen Steuer-/Preisregeln erfinden.
- Kurze Aufnahmemitteilung: Nummer, Leistungen/Mengen, Gesamt/bezahlt/Rest und voraussichtlicher Termin. Bei COMPLETED getrennte Fertigmitteilung „Ihr Auftrag ist abholbereit“ plus Nummer und ggf. Rest; voraussichtlicher Termin ist keine bestätigte Fertigstellung. COLLECTED/CANCELLED dürfen keine falsche Abholbereit-Nachricht erhalten.
- Geräteaktionen später nach explizitem Klick: druckbarer Kundenbeleg, E-Mail-Entwurf, WhatsApp-Entwurf an sichtbaren Empfänger, native Teilen-Funktion für verfügbare Geräte-Apps (z. B. Telegram) mit Kopier-Fallback. Vorschau/Prüfung vor Weitergabe. Keine Behauptung „gesendet“ nach bloßem Öffnen einer App oder Druckdialog-Abbruch.
- Keine localhost-URL oder geschützte interne ADMIN-Rechnungsroute an Kunden als angeblich erreichbaren Rechnungslink senden. Vorerst Inhalt/Beleg teilen; öffentlich erreichbare Kundenansicht gehört zu separat festzulegendem Hosting/Kundenportal.
- Automatische Fertigmeldung ist ein eigener eventbasierter Backend-Prozess beim Übergang zu COMPLETED: Kanal/Empfänger und eingerichteter Anbieter müssen feststehen; erst nach erfolgreichem Commit, Versandfehler und Duplikate beherrschen, keine Blockade oder automatische Rücknahme des fachlichen Status bei Providerfehler. Noch keine Anbieterwahl/Kosten-/Provideranbindung vorgenommen, keine Desktop-Automation dafür erzeugen.

Offizielle Mechanismen am 14.12.2026 geprüft: MDN Window.print öffnet den Druckdialog; MDN Navigator.share öffnet den nativen Teilen-Dialog (verfügbare Ziele geräteabhängig, keine Zustellbestätigung); WhatsApp Click-to-Chat kann Empfänger und vorausgefüllten Text öffnen; Telegram Web-Sharing verlangt URL/Text und ist kein automatischer Bot-Versand. Quellen: https://developer.mozilla.org/en-US/docs/Web/API/Window/print ; https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share ; https://faq.whatsapp.com/5913398998672934/ ; https://core.telegram.org/widgets/share . Kein Fake-Public-Link für Telegram verwenden.

Dokumentations-/Vertragsinspektion ohne Codeänderung oder neue Tests. Letzter tatsächlich geprüfter Stand Frontend 1062/1062 plus TypeScript/Build, Backend 445/445 in 34 Klassen. Beide context/AGENTS sowie README/HELP aktualisiert. Keine Datenbankmutation, Versand, Staging oder Commit. Nach Nutzerantwort konkreten kleinen Implementierungsschritt ausführen.

## 09.4.3 – Bearbeitungstermin, Datumsformat und Abholstatus (14. Dezember 2026)

Nutzeranforderungen: NORMAL drei Werktage; ausdrücklich Montag bis Samstag gewählt, Zahlungszeitpunkt mit Datum und Uhrzeit DD.MM.YYYY HH:mm; Zustand „Abgeholt“ bedienbar. Implementiert, manuelle Nutzerabnahme offen. Keine allgemeine Suche/PDF-/Zahlungsfunktion hinzugefügt.

- Drei Bearbeitungstage nach dem Annahmetag zählen Montag bis Samstag, Sonntage überspringen; kein Feiertagskalender. Neue reine Backend-Regel AssignmentDeadline.calculate wird bei Aufnahme und notwendiger NORMAL-Neuberechnung im bestehenden Prioritätswechsel verwendet. EXPRESS bleibt am Annahmetag bzw. beim Upgrade heute. Bestehende gespeicherte Termine nicht rückwirkend massenhaft geändert; bisherige unveränderte Priorität behält ihren Termin. Frontend-Vorschau verwendet dieselbe Tageszählung, bleibt unverbindlich. Beispiel Do 17.12.2026 -> Mo 21.12.2026, Sa 19.12.2026 -> Mi 23.12.2026. Erster Tag ist der Folgetag.
- InvoiceResponseDto erweitert um dueDate (nullable LocalDate) und assignmentStatus (bestehender AssignmentStatus). InvoiceMapper liefert aktuelle Auftragswerte; keine neue Datenbankspalte/Migration. Diese Werte gehören zum aktuellen Auftrag und sind nicht als neu kopierte Rechnungs-Snapshotfelder gespeichert. Alte Idempotenz-Receipts bleiben historische Antworten; frische Rechnungs-GETs liefern die neuen Daten. Backend neu starten/aktualisieren, bevor das Frontend den erweiterten Vertrag erwartet.
- Rechnung zeigt „Voraussichtliche Abgabe“, Auftragsstatus und Zahlungszeitpunkt DD.MM.YYYY HH:mm ohne ISO-T/Sekunden. Sonstige angezeigte Datumswerte DD.MM.YYYY. Der LocalDateTime-Wert wird ohne erfundene Zeitzonenverschiebung dargestellt. Nullwerte weiterhin Gedankenstrich.
- „Abgeholt“ ist der bestehende Auftragsstatus COLLECTED, getrennt von paid/amountPaid/balance. Statusablauf OPEN -> IN_PROGRESS -> COMPLETED -> COLLECTED beibehalten. Rechnungsdetail zeigt jeweils den nächsten erlaubten Button (In Bearbeitung/Fertig/Abgeholt), ADMIN/MANAGER mit expliziter Bestätigung. Keine Sprünge, Rücksetzungen oder zusätzlichen Storno-/Zahlungsaktionen. COLLECTED/CANCELLED terminal, bei stornierter Rechnung keine Aktion. Backend bleibt maßgeblich; Abholung erfordert im bestehenden Backend keine vollständige Zahlung, daher keine neue Zahlungsbedingung erfunden.
- Frontend verwendet vorhandenen PATCH /api/assignments/{assignmentId}/status ausschließlich mit status. Rechnungs-ID und Auftrags-ID nicht verwechseln. Doppelklick gesperrt; Empfang anhand id/status geprüft, danach frischer Invoice-GET und erst bei bestätigtem Zielstatus Erfolg. Zahlungsstand bleibt erhalten. Liste zeigt Zahlung und Auftrag getrennt in der Statuszelle, inklusive „Abgeholt“.
- Keine automatische Schreibwiederholung. Netzwerk-/Server-/unpassende Antwort oder unbestätigte Nachlese sperren weitere Statusaktionen; „Aktuellen Stand laden“ sendet nur GET. Früherer Zustand allein bestätigt nicht, dass eine unsichere Mutation abgebrochen wurde. Bekannte HTTP-Ablehnungen erlauben nach frischem Lesen eine neue bewusste Aktion; fehlgeschlagene Nachlese bewahrt diese Unterscheidung. Routen-/Sitzungswechsel hide/cancel, verspätete Antworten ohne passende Session/ID nicht anzeigen. Verlassen während laufender Statusaktion verlangt Bestätigung, Logout bleibt frei. Nach Verlassen später frisch lesen; Abbruch garantiert keinen Rollback.
- Durch die neuen aktuellen Auftragsfelder deckte die unveränderte Backend-Abfragezahlprüfung zusätzliche Einzelabfragen auf. Bestehende InvoiceRepository.fetchLinesByIds-Sammelabfrage lädt nun die zugehörigen Aufträge mit (join fetch); keine Lockerung der Query-Grenzen. Keine globale Eager-Umstellung.

Prüfstand: Frontend-Baseline 1047/1047, abschließend 1062/1062 in 39 Dateien sowie beide TypeScript-Prüfungen/Produktionsbuild erfolgreich. Neue Fälle für Montag–Samstag inkl. Sonntag/Jahreswechsel/Schaltjahr, deutschen Zahlungszeitpunkt und Termin, Bestätigung/Abbruch, nächste Statusübergänge, Abholung ohne Zahlungsänderung, ungewisse Writes, bekannte Ablehnung mit fehlgeschlagenem GET/erneutem GET und Logout. Reale App-/Auth-/Interceptor-Integration mit simuliertem HTTP für Abholung. Backend-Baseline 437/437; finaler Maven-clean-test-Lauf 445/445 Tests in 34 Klassen, keine Fehler oder übersprungenen Tests, einschließlich echter PostgreSQL-Integrations-/Parallelitätstests auf den dedizierten Testdatenbanken. Unveränderte Query-Zählgrenzen nach Sammelabfragekorrektur erfolgreich. Ergänzte feste Deadline-Tests und bestehende HTTP-Integrationsassertionen für dueDate/assignmentStatus und COLLECTED; Query-Zähltests unverändert beibehalten. Kein Agent-Live-Browser-/API-Nachweis, keine normale Datenbankmutation/Migration, Staging oder Commit. Beide context/AGENTS, README/HELP und betroffene Postman-Anleitung gepflegt. Vorhandene Zusatzbilder separat erhalten.

### Manuelle Abnahme 09.4.3 (offen)

1. Backend und Frontend mit aktuellem Code starten. Mit synthetischen Daten neue NORMAL-Aufnahme bestätigen; Termin mit drei Mo–Sa-Tagen nach Annahme vergleichen, Sonntag übersprungen. Rechnung öffnen: gespeicherter Termin und Zahlungszeitpunkt (falls vorhanden) in gewünschtem Format. Alte Termine bleiben unverändert.
2. In Rechnungsdetails als ADMIN/MANAGER „In Bearbeitung“, danach „Fertig“ jeweils bestätigen; anschließend „Als Abgeholt markieren“ einmal abbrechen und dann bestätigen. „Abgeholt“ in Details und frisch geladener Liste sichtbar; kein weiterer Übergangsbutton. Dies schreibt tatsächliche Auftragsstatus und schließt nach Fertig die bisher gesperrten Inhaltsänderungen aus; nur passende Testaufträge verwenden.
3. Zahlungsbetrag/Rest vor und nach Abholung vergleichen: unverändert. Logout weiterhin ungehindert. Fehler-/Ungewissheitsfälle sind zusätzlich automatisiert simuliert; keine neue Zahlung oder Stornierung für diese Prüfung erforderlich.

Nächster Schritt: Nutzerabnahme dieses ergänzten Umfangs, danach getrennte Git-Befehle; 09.4 nicht pauschal geschlossen.

## 09.4.2 vom Nutzer abgenommen – Rechnungsinformationen offen (14. Dezember 2026)

Der Nutzer bestätigt „Alles funktioniert korrekt. 09.4.2 ist genehmigt, wir können committen“ und meldet ergänzend fehlende Informationen auf der Rechnung. Rechnungsliste, Paginierung und Navigation sind damit im implementierten Umfang manuell vom Nutzer abgenommen. Welche Rechnungsinformationen und welche Ansicht gemeint sind, ist noch zu klären; dazu wurde konkret nachgefragt. Nicht als vollständige Freigabe des Rechnungsinhalts oder Abschluss von Kapitel 09.4 auslegen. Keine Felder oder zusätzliche Geschäfts-/Steuerregeln auf Verdacht ergänzen.

Beide context/AGENTS und README/HELP aktualisiert. Reiner Dokumentationsnachtrag, keine neuen Anwendungstests: letzter Frontend-Prüfstand 1047/1047 in 39 Dateien sowie beide TypeScript-Prüfungen/Produktionsbuild erfolgreich; Backend vorherige 437/437 in 33 Klassen nicht erneut ausgeführt. Nutzerabnahme ist Nutzer-Evidenz, kein zusätzlicher Live-Nachweis durch den Agenten. Keine Datenbankmutation, Staging oder Commit. Nutzer erhält scoped Git-Befehle für Liste/Navigation und Dokumentation; Zusatzbilder/-READMEs bleiben separat ungestaged.

Nächster Schritt: fehlende Informationen der Rechnungsliste oder Detailansicht anhand der Nutzerangaben konkretisieren, vorhandene Backend-Felder abgleichen und dann gezielt ergänzen. Suche/PDF/Zahlungsaktionen sind damit nicht automatisch beauftragt.

## 09.4.2 – Rechnungsliste und Navigation implementiert (13. Dezember 2026)

Der Nutzer beauftragt den vorgeschlagenen nächsten Schritt Rechnungsliste mit „ok, ja das macht sinn. Ich wollte auch den schritt gehen“. Implementiert; manuelle Nutzerabnahme noch offen. 09.4.1 bleibt abgenommen.

- Hauptmenü „Rechnungen“ und geschützte lazy Route /invoices für ADMIN/MANAGER über bestehende ACCESS_POLICY.invoices, Auth-/Role-Guards und komponenteninternen Leseschutz. Backend-Leserechte für weitere interne Rollen/Kunden nicht geändert. Kein neuer Schreibzugriff.
- Bestehender GET /api/invoices?page=0&size=10 (Seitenindex nullbasiert), zehn Datensätze pro Seite. Bereits vorhandene Backend-Sortierung nach id aufsteigend beibehalten; keine neue Sortier-/Suchfunktion. ArchivableRepository.findAll(Pageable) liefert nur nicht archivierte Rechnungen. Gesamtanzahl ist deshalb nicht automatisch die Zahl sämtlicher Datenbankzeilen; Storno und Archivierung bleiben verschiedene Zustände.
- Tabelle mit Rechnungsnummer als Detail-Link, Datum, Kundenname, Gesamtbetrag, Restbetrag und Status. Offen/Teilweise bezahlt/Bezahlt/Storniert unterscheiden; Storno hat Vorrang bei Rest null. Kompakte Spalten, ungetrennte Datums-/Betrags-/Statuswerte und gezielter Tabellen-Scroll auf kleinen Breiten. Keine zusätzlichen Telefon-/Adressspalten.
- Paginierung „Zurück“/„Weiter“, Gesamtzahl und Seite; erster/letzter Seitenwechsel begrenzt, keine parallelen Button-Aktionen beim Laden. URL-Parameter page ist reaktiv, nichtnegative unterstützte ganze Zahl; ungültige Werte senden keinen GET. Route-/Seiten-/Sitzungswechsel blenden alte Daten sofort aus und canceln GETs; Komponentenzerstörung räumt auf.
- PageResponse-Metadaten einschließlich angefragter Seitennummer/-größe, Summen/Flags/Inhaltsanzahl und eindeutige Rechnungs-IDs vor Anzeige geprüft; Rechnungszeilen verwenden den bestehenden validierten Detail-Lesevertrag. Leere Datenbank getrennt von mittlerweile leerer höherer Seite; „Zur ersten Seite“ ermöglicht Rückkehr. Fehler/403/401 über bestehende Architektur, bewusstes GET-Neuladen statt automatischen Retries.
- Listenlink /invoices/:id?listPage=N lädt weiterhin frische Details. Neue Detailnavigation „Zur Rechnungsliste“ stellt die sichere Listenseite wieder her und lädt sie frisch; ungültiger listPage fällt auf null zurück. Bisheriger „Zur Auftragsannahme“-Link und In-Memory-Aufnahmeverhalten erhalten. Keine Liste aus dem alten Intake-Receipt aufgebaut.

Tatsächlich geprüft: Frontend-Baseline 1014/1014; abschließend 1047/1047 Tests in 39 Dateien (33 zusätzliche Fälle), beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Neue Listen-/Page-Vertragstests für Inhalt, leere/ungültige Seiten, Metadaten, Doppelte/ungültige Rechnungen, Ladefehler, Navigation, Sessionverlust/Rollen und Cleanup; reale App-/Router-/Auth-/Interceptor-Integration mit simuliertem HTTP für Menü, Seitenwechsel, Detail/Rückkehr mit Seitenerhalt, ausgeschlossene Rollen, anonymen Zugriff, Navigation-Abbruch der Anfrage und 401. Bisherige ADMIN-Menüanzahl erwartungsgemäß auf sieben aktualisiert. Kein Live-Browser-/API-Nachweis. Backend-Code unverändert; vorherige 437/437 aus 09.3.4 nicht erneut ausgeführt. Keine neue Migration oder normale Datenbankmutation, kein Staging/Commit. Beide context/AGENTS sowie README/HELP aktualisiert. Vorhandene Zusatzbilder/-Dokumentation separat unangetastet.

### Manuelle Abnahme 09.4.2 (offen)

1. Als ADMIN oder MANAGER über „Rechnungen“ öffnen: vorhandene, nicht archivierte Rechnungen mit Nummer/Kunde/Beträgen/Status sichtbar. Bei mehr als zehn Datensätzen „Weiter“ und „Zurück“ prüfen; nur für diese Prüfung keine zusätzlichen Rechnungen erzeugen.
2. Eine ältere Rechnung öffnen. Nummer und Beträge vergleichen, über „Zur Rechnungsliste“ zurückkehren: ursprüngliche Seite bleibt erhalten. Detail-GET und Listen-GET speichern nichts. „Zur Auftragsannahme“ weiterhin erreichbar.
3. Logout und erneute Anmeldung prüfen: keine alten Rechnungszeilen. EMPLOYEE/ACCOUNTING/CUSTOMER erhalten weder Rechnungsmenü noch diese Frontend-Liste. Direkter Reload führt wie bisher wegen Memory-only-Auth zur Anmeldung.

Nächster Schritt nach Nutzerabnahme: scoped Commit-Befehle, anschließend nächsten 09.4-Umfang (Suche bzw. Druck/PDF) abstimmen. Keine Suche, Sortiersteuerung, Zahlungs-/Stornoaktion oder Bildregistrierung implizit enthalten.

## 09.4.1 vom Nutzer abgenommen (13. Dezember 2026)

Der Nutzer bestätigt zunächst den sichtbaren Rechnungslink und anschließend mit „Ja es funktionniert auch“ das Öffnen der Rechnung, die Detailprüfung und die Rücknavigation. Damit ist die lesende Rechnungsdetailseite 09.4.1 manuell vom Nutzer abgenommen. Diese Bestätigung ist Nutzer-Evidenz; der Agent hatte zuvor nur den leeren Entwurfszustand live angesehen, nicht selbst Rechnungserfolg oder Beträge geprüft. Ältere offene Abnahmehinweise sind historische Stände.

Beide context/AGENTS sowie README/HELP aktualisiert. Dokumentationsnachtrag ohne neue Anwendungstests: letzter Frontend-Prüfstand 1014/1014 in 38 Dateien plus beide TypeScript-Prüfungen/Produktionsbuild; Backend vorherige 437/437 in 33 Klassen nicht erneut ausgeführt. Keine Datenbankmutation, Staging oder Commit durch den Agenten. Nutzer erhält gezielte Git-Befehle für die Rechnungsdetailseite und Dokumentation. Die separat vorbereiteten Bildassets/-READMEs bleiben dabei ungestaged, ihre Registrierung ist weiterhin offen.

Nächster Schritt: weitere Rechnungsnavigation bzw. 09.4.2 gemeinsam festlegen; Rechnungsliste/Suche oder Druck/PDF sind noch keine genehmigte Implementierung. 09.4 insgesamt wird durch diese einzelne Detailseitenabnahme nicht geschlossen.

## Sichtbarkeit des Rechnungslinks geprüft (13. Dezember 2026)

Auf die Nutzermeldung eines fehlenden Links die tatsächlich geöffnete Auftragsannahme mit Computer Use ausschließlich lesend angesehen. Beobachtet: Status „Entwurf – noch nicht gespeichert“ und leeres Kundenformular. Keine gespeicherte Erfolgsanzeige in diesem beobachteten Zustand. Keine Aussage darüber, was zuvor angezeigt wurde oder ob der laufende Browser alle aktuellen Quelldateien geladen hat.

Der vorhandene Link „Rechnung anzeigen“ steht im Code direkt über „Neuen Auftrag aufnehmen“ innerhalb der Erfolgsanzeige. Eine neue Aufnahme leert deren In-Memory-Ergebnis; alte Rechnungen sind über das neue Formular ohne separate Rechnungsnavigation nicht erreichbar. Diese fehlt im vereinbarten ersten Detailseitenumfang bewusst noch. Keine neue Aufnahme allein für diesen Hinweis gespeichert, kein Reload/Logout durchgeführt. Kein Fehler der Linkdarstellung in der Erfolgsanzeige live nachgewiesen; manuelle 09.4.1-Abnahme weiterhin offen. Keine Codeänderung/neuen Tests; vorheriger Prüfstand Frontend 1014, Backend vorherige 437. Dokumentation beider Projekte abgeglichen.

## 09.4.1 – Lesende Rechnungsdetailseite implementiert (13. Dezember 2026)

Der Nutzer hat den konkreten Navigationsablauf und den anfänglichen ADMIN-/MANAGER-Frontend-Zugang ausdrücklich mit „Ja es passt“ genehmigt. Seite implementiert, automatische Prüfung abgeschlossen; manuelle Nutzerabnahme dieses neuen Verhaltens noch offen. Frühere Vorschlags-/Noch-nicht-implementiert-Aussagen unten sind historische Planungsstände.

- Erfolgreiche Aufnahme bietet „Rechnung anzeigen“ mit invoice.id. Neue lazy Route /invoices/:id mit eigener ACCESS_POLICY.invoices (ADMIN/MANAGER), bestehenden Auth-/Role-Guards und zusätzlichem komponenteninternen Rollenschutz. Keine neue Backend-Einschränkung: dessen weiter gefasste Leserechte bleiben erhalten. Keine zusätzliche Hauptmenü-/Listenfunktion.
- InvoiceService lädt GET /api/invoices/{id} und prüft die Antwort-ID, zentrale Felder, sichere IDs, Datumswerte, Währung, Summen-/Positionskonsistenz und Zahlungs-/Restlogik vor Anzeige. Eigener Rechnungs-Lesevertrag statt Intake-Erfolgsvalidator: spätere Revisionen, andere aufnehmende Mitarbeiter, Teilzahlungen und Storno sind gültig. Optionale Legacy-/Snapshotfelder zeigen einen Gedankenstrich.
- Anzeige: gespeicherte Nummer, Rechnungs-/Ausstellungsdatum, Auftrag-ID, Priorität/Revision, Kunden-/Mitarbeiter-Snapshots, Leistung/Menge/Einzelpreis/Positionssumme sowie Zwischensumme/Zuschlag/Gesamt/Zahlung/Rest/Zahlungszeitpunkt. Stück-/kg-Darstellung und deutsche Zahlenformatierung. Kein zusätzlicher Auftrags-GET für einen im DTO nicht vorhandenen Termin. Tabellen lassen nötigenfalls gezieltes horizontales Scrollen zu; Nummern-/Betragsspalten bleiben zusammen.
- Zahlungsstatus explizit Offen, Teilweise bezahlt, Bezahlt oder vorrangig Storniert. Storno mit balance=0 gilt nicht als Zahlungsnachweis. Nullrechnung darf bezahlt sein. Gespeicherte Snapshots werden weder aus aktuellem Kundenprofil noch Katalog nachgebaut.
- Positive sichere numerische ID vor HTTP; paramMap reaktiv und switchMap cancelt veraltete GETs. Alte Daten sind bei ID-/Sitzungs-/Berechtigungswechsel sofort verborgen; Destroy räumt Abonnements auf. 401 bestehender Logout, 403 ohne Logout, 404 eigene Meldung, andere Fehler oder unplausible Antworten mit bewusster GET-Wiederholung. Kein automatischer Retry, kein neuer Schreibrequest und keine Auth-Persistenz.
- „Zur Auftragsannahme“ führt per RouterLink zurück; der bisher bestätigte In-Memory-Vorgang bleibt innerhalb derselben Sitzung erhalten. Invoice-GET zeigt frische Daten statt des unveränderlichen alten Idempotenz-Receipts. Logout/Reload-Einschränkungen bleiben wie vereinbart.

Prüfung: Baseline 977/977; abschließend 1014/1014 Tests in 38 Dateien (37 zusätzliche Fälle), beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Neue Komponenten-/Vertragsfälle für Zahlungs-/Storno-/Nullzustände, IDs, Sitzungen, Routenwechsel, Antwortfehler und Lesefehler; echte App-/Router-/Auth-/Interceptor-Integration für Erfolgslink/frischen GET/Rückkehr, denied Rollen, anonymen Direktaufruf und 401. HTTP-Transport simuliert; kein zusätzlicher Live-Browser-/API-Nachweis. Backend-Code unverändert; vorherige 437/437 aus 09.3.4 nicht erneut ausgeführt. Keine Migration, normale Datenbankmutation, Staging oder Commit. Vorhandene Zusatzbilder/-Dokumentation unverändert separat erhalten. Beide context/AGENTS sowie README/HELP aktualisiert.

### Manuelle Abnahme 09.4.1 (offen)

1. Als ADMIN oder MANAGER vorhandene bestätigte Aufnahme öffnen oder mit synthetischen Daten neu speichern (dies schreibt tatsächlich). „Rechnung anzeigen“ öffnet die passende Nummer und aktuelle Positionen/Beträge; Daten mit dem Backend vergleichen.
2. „Zur Auftragsannahme“ zeigt die bestätigte Aufnahme wieder, ohne erneuten POST. Rechnung erneut öffnen, soweit vorhandene Daten verfügbar: unbezahlt/bezahlt prüfen; Teilzahlung/Storno nur mit bereits vorhandenen Testdaten, keine zusätzlichen Mutationen für diese Abnahme erforderlich.
3. Aus der Rechnungsdetailseite abmelden: Logout darf nicht blockieren, nach erneuter Anmeldung keine alten Rechnungsdaten. Vollständiger Browser-Reload führt wegen Memory-only-Auth weiterhin zur Anmeldung. Ungültige/nicht vorhandene IDs und schnelle Routenwechsel sind zusätzlich automatisiert geprüft; eine Adressleisteneingabe mit Reload ist kein Test derselben angemeldeten Sitzung.

Nächster Schritt nach Nutzerabnahme: Commit-Befehle; weitere 09.4-Ziele (z. B. Druck/PDF oder breitere interne Lesernavigation) separat abstimmen. Keine Zahlungs-/Stornoaktionen oder Kundenportal implizit implementiert.

## 09.4.1 – Backend-Vertrag geprüft, Navigationsvorschlag (13. Dezember 2026)

Auf „legen wir los“ den vereinbarten ersten Schritt Backend-Vertrag/Berechtigungen und Navigation geprüft. Noch keine Rechnungsdetailseite implementiert. Kapitel 09.3 bleibt abgeschlossen. Der konkrete Navigations-/Frontend-Rollenplan unten ist ein Vorschlag zur Entscheidung des Nutzers, keine bereits genehmigte neue Berechtigungsanforderung.

Geprüfter Ist-Vertrag:
- GET /api/invoices/{id} liefert ApiResponse<InvoiceResponseDto>. SecurityConfig erlaubt authentifizierte GETs; CurrentAccess.requireOwner beschränkt CUSTOMER auf die Rechnung des eigenen Kunden. Interne Rollen können Rechnungen lesen; die bisherige Aufnahme bleibt ADMIN/MANAGER. Keine neue Backend-Rollenbeschränkung implizit einführen.
- DTO: id, invoiceNumber, invoiceDate, issuedAt, assignmentId, gespeicherte customerFirstName/LastName/Phone/Email/Address, employeeId/Name, priority, currency=FCFA, lines (jobId,name,unit,quantity,unitPrice,lineTotal), subtotal,surcharge,amountTotal,amountPaid,balance,paid,paidAt,cancelled,loginAllowed,revision. Kunden-/Positionsdaten sind Rechnungs-Snapshots, nicht aktuelle Katalog-/Profilwerte.
- Kein customerId, Auftragstitel oder dueDate im Rechnungs-DTO. Für diesen ersten Leseschritt keinen zusätzlichen Auftrag-GET nur für den Termin einführen. Datum-/Nullable-Felder anhand tatsächlicher Daten behandeln.
- InvoiceMapper liefert bei cancelled=true balance=0; daraus keinen Zahlungsstatus ableiten. Stornierung hat Vorrang in der Anzeige; bezahlt/unbezahlt bzw. Teilzahlung anhand Serverfeldern unterscheiden. Nicht den Intake-Erfolgsvalidator wiederverwenden: Detailansichten dürfen spätere Revisionen, andere annehmende Mitarbeiter, Teilzahlungen und Stornierungen enthalten.
- Noch kein Frontend-Rechnungsfeature/Policy vorhanden. Bestehende Endpunkte für Rechnungsliste, Historie, Zahlung, Stornierung und Loginsperre sind keine automatische Freigabe neuer UI-Aktionen.

Konkreter Vorschlag für die nächste Implementierung:
1. In erfolgreicher Auftragsannahme Link „Rechnung anzeigen“ mit gespeicherter invoice.id; separate lazy Route /invoices/:id. Zunächst Frontend-Zugriff ADMIN/MANAGER passend zum Einstieg aus der Aufnahme; Backend-Leserechte unverändert. Andere interne Rollen und Kundenansicht später bewusst abstimmen.
2. Reine lesende Detailseite mit Kunden-/Mitarbeiter-Snapshot, Nummer/Datumsangaben, Auftrags-ID, Positionen, Mengen/Einzelpreisen/Summen, Priorität, Währung und Zahlungs-/Stornostatus. Frischer GET bei Einstieg; keine Übernahme des alten Idempotenz-Receipts als aktueller Rechnungsstand.
3. Navigation „Zur Auftragsannahme“ über Angular Router; der bisherige bestätigte Vorgang bleibt in derselben Sitzung erhalten. Neuer Auftrag weiterhin nur über die bestehende bewusste Aktion. Kein zusätzlicher Hauptmenüpunkt/keine Rechnungsliste in diesem kleinen Schritt.
4. Positive sichere ID validieren; reaktive Routeparameter mit switchMap, alte Daten bei ID-/Sitzungswechsel sofort ausblenden, Antwort-ID prüfen. 401 bestehender Logout, 403 Zugriff verweigert ohne Logout, 404 nicht gefunden, Netzwerk-/Serverfehler mit bewusster GET-Wiederholung. Keine Rückleitungs-/Auth-Persistenz-Erweiterung.
5. DOM-/Service-/Routertests für Erfolg, Rollen, kaputte IDs, schnelle Routenwechsel, unpassende Antwort, Sitzung, Fehler, Null-/Teilzahlungs-/Stornoanzeigen. PDF/Druck, Zahlung, Korrektur, Stornieren und Kundenportal separat.

Beide context/AGENTS, README/HELP aktualisiert. Nur Codeinspektion und Dokumentation, keine Anwendungscodeänderung, keine neuen Tests oder Live-API-/Browserprüfung. Letzter tatsächlicher Stand Frontend 977/977 sowie beide TypeScript-Prüfungen/Build, Backend 437/437 in 33 Klassen. Keine Datenbankmutation, Staging oder Commit. Zusatzillustrationen bleiben separat.

## 09.3 abgeschlossen – Nutzerabnahme 09.3.4 (13. Dezember 2026)

Der Nutzer bestätigt nach der Abschlusscheckliste „machen wir weiter alles läuft“. Damit ist 09.3.4 manuell vom Nutzer abgenommen und Kapitel 09.3 – Auftragsannahme innerhalb des vereinbarten Umfangs abgeschlossen. Dies ist Nutzer-Evidenz, kein zusätzlicher Live-Nachweis durch den Agenten.

Dokumentationsnachtrag ohne neue Anwendungstests: letzter erfolgreicher Stand Frontend 977/977 in 37 Dateien, beide TypeScript-Prüfungen und Produktionsbuild; Backend clean test 437/437 in 33 Klassen, keine Fehler oder übersprungenen Tests. Beide context/AGENTS, README/HELP und Integrationcheckliste aktualisiert. Keine Datenbankmutation, kein Staging/Commit durch den Agenten. Zusatzillustrationen bleiben separat vorbereitet und noch nicht in der App registriert.

Nächster Schritt nach dem Nutzer-Commit: 09.4 – Rechnungsdetailansicht. Zunächst Backend-Lesevertrag/Berechtigungen und Navigation festlegen: aus der erfolgreichen Aufnahme gespeicherte Rechnung öffnen, frische Serverdaten mit Kunde, Positionen, Summen und Zahlungsstand anzeigen, Lade-/Fehler-/Sitzungszustände sicher behandeln. PDF, nachträgliche Zahlung und Statusänderungen bedürfen gesonderten Umfangs.

## 09.3.4 – Integration und Abschlussprüfung (13. Dezember 2026)

Vom Nutzer ausdrücklich beauftragt. 09.3.1–09.3.3 bleiben manuell abgenommen; die technische Abschlussprüfung 09.3.4 ist durchgeführt, ihre abschließende Nutzerabnahme steht separat aus. Keine neue Produktfunktion oder Backend-Code-/Schemaänderung.

- Drei zusätzliche durchgehende Angular-App-Integrationstests mit echtem Router, Guards, AuthService und Interceptor: Bestandskunde mit EXPRESS/voll bezahlt und genau einem minimalen POST; ungewisses Ergebnis mit abgebrochener/bestätigter Navigation, Rückkehr ohne automatischen Request und expliziter byte-/schlüsselidentischer Wiederholung; Logout während laufender Speicherung mit Abbruch und neuer Sitzung ohne alte Kunden-/Review-/Ergebnisdaten.
- Rollen/Navigation/API-Vertrag abgeglichen: ADMIN/MANAGER für Intake; eigene positive Mitarbeiter-ID; backendseitige Berechtigung bleibt maßgeblich. Genau eine Kundenalternative; keine getrennten Kunden-/Konto-/Rechnungs-POSTs. Vorschau bleibt unverbindlich, Empfangsdaten und Servertermin maßgeblich. Bestehende Validierungs-, Rundungs-, Antwortzuordnungs-, Fehler-, Sitzungs- und Idempotenztests beibehalten.
- Tatsächlich ausgeführt: Frontend-Baseline 974/974; abschließend 977/977 Tests in 37 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Backend erneut mit Maven clean test ausgeführt: 437/437 Tests in 33 Klassen, keine Fehler oder übersprungenen Tests. Bestehende echte PostgreSQL-Integrations-/Parallelitätstests auf dedizierten Testdatenbanken erfolgreich; keine normale Anwendungsdatenbank verwendet. Kein Agent-Live-Browser-/API-Test gegen die normale Anwendung. Angular-HTTP ist simuliert und wird nicht als gemeinsamer Browser-Backend-End-to-End-Test ausgegeben.
- Prüfmatrix und kurze abschließende manuelle Checkliste unter Frontend docs/intake-integration.md. Keine normale Datenbankmutation, keine neue Migration, kein Staging/Commit. Die separat vorbereiteten 13 Zusatzbilder bleiben ohne App-Registrierung und unverändert außerhalb dieses Schritts.

Nächster Schritt: Nutzer bestätigt die kurze abschließende Checkliste. Danach kann 09.3 insgesamt als abgenommen abgeschlossen und der Integrationsnachweis committet werden. Anschließend Anforderungen für 09.4 Rechnungsdetailansicht festlegen; keine automatische Erweiterung um PDF, Status-/Zahlungsverwaltung oder Kundenportal.

## 09.3.3 vom Nutzer abgenommen (13. Dezember 2026)

Der Nutzer meldet „alles läuft“ und bestätigt ausdrücklich, dass dies die manuelle Abnahme von 09.3.3 – Auftragsannahme speichern ist. Damit ist dieser Implementierungsschritt manuell vom Nutzer abgenommen. Dies ist Nutzer-Evidenz, keine zusätzliche vom Agenten beobachtete Browser-/API-Prüfung. Historische offene Abnahmehinweise unten beschreiben den früheren Stand.

Dokumentationsnachtrag ohne Codeänderung oder erneute Tests. Letzter Frontend-Prüfstand: 974/974 Tests in 37 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; Backend vorherige 437/437 nicht erneut ausgeführt. Beide context/AGENTS sowie README/HELP aktualisiert. Keine Datenbankmutation, kein Staging/Commit durch den Agenten. Git-Befehle für den Nutzer betreffen 09.3.3 und dessen Kerndokumentation; die separat vorbereiteten Bilddateien und Bild-READMEs bleiben ungestaged für ihren eigenen Schritt. Ihre App-Registrierung ist weiterhin offen; die Abnahme von 09.3.3 bestätigt nicht automatisch diese Bildintegration.

Nächster kleiner Schritt: nach dem Nutzer-Commit separat 09.3.4 – Integration und Abschluss der Auftragsannahme abstimmen. Keine automatische Umsetzung weiterer Schritte.

## Ergänzende Leistungsmotive (13. Dezember 2026)

Auf Nutzerwunsch 13 neue Illustrationen mit dem eingebauten image_gen erzeugt und als unveränderte PNGs unter Frontend public/images/jobs/new-motifs gespeichert: Bluse, Safarihemd, T-Shirt, Hosenensemble, Rockensemble, Schlafanzug, Brautkleid, Babybody, Moskitonetz, Tagesdecke, Seidenkleid, Waschen + Trocknen und Wäsche pro Kilogramm (Korb auf Waage). Das bestehende DRYING-Bild deckt Trocknen allein ab. Vorschau, Zuordnungsvorschläge und finale Prompts stehen in new-motifs/README.md.

Status: Bilddateien vorbereitet, noch keine neuen auswählbaren illustrationKey-Werte. Die bisherigen 34 registrierten WebP-Motive, Backend-Enum und Datenbank-Constraint bleiben unverändert. Spätere Integration benötigt abgestimmte neue Schlüssel in Backend/Frontend und eine neue Migration; V20 nicht nachträglich verändern. Keine bestehenden Zuordnungen, Katalogdatensätze, Preise, kg-Paketregeln oder Zahlungsregeln aus dem Foto übernommen. Unklare/verdeckte Bezeichnungen nicht geraten. Visuelle Nutzerabnahme offen; 09.3.3-Abnahme ebenfalls weiter offen.

Prüfung: alle 13 lokalen Dateien auf PNG-Signatur, quadratische Abmessungen und Mindestgröße 640px geprüft; Motive visuell angesehen. Keine Anwendungscodeänderung, deshalb keine neuen Anwendungstests. Letzter Frontend-Prüfstand weiterhin 974/974 plus beide TypeScript-Prüfungen/Build; Backend vorherige 437/437 nicht erneut ausgeführt. Keine normale Datenbankmutation, kein Staging/Commit. Alle sechs Kerndokumente und betroffene Bilddokumentation aktualisiert.

## 09.3.3 – Auftragsannahme speichern (12. Dezember 2026)

Aktueller Stand: vom Nutzer beauftragt und implementiert; manuelle Abnahme noch offen. Dieser Abschnitt ersetzt ältere Aussagen, 09.3.3 sei noch nicht beauftragt. Beide Arbeitsverzeichnisse waren zu Beginn sauber; historische Hinweise auf den früheren Index sind keine aktuelle Git-Lage.

- Erst die ausdrückliche Bestätigung in der Prüfansicht sendet POST /api/assignments. Genau eine Kundenalternative (customerId oder newCustomer), eigene Mitarbeiter-ID, Titel/Beschreibung, Priorität, Zahlungswahl und jobId/Menge werden übermittelt. Neue Telefonnummer lokal mit neun Ziffern; keine Vorschaupreise, Bildschlüssel oder separaten Kunden-/Konto-/Rechnungs-POSTs. Das bestehende Backend erzeugt die zusammengehörigen Daten in seiner Transaktion.
- Ein kryptografisch erzeugter UUID-Idempotency-Key und der serialisierte Body werden pro bestätigter Aufnahme festgehalten. Doppelklicks und Bearbeitung während des Sendens sind gesperrt. Keine automatischen Schreibwiederholungen. Eine bewusst ausgelöste Wiederholung verwendet exakt denselben Body und Schlüssel.
- Ein einzelner, begrenzter In-Memory-Vorgang im root-Service überlebt Angular-Routenwechsel derselben Sitzung, einschließlich noch laufender HTTP-Anfrage. Rückkehr zeigt den laufenden Vorgang oder dessen Ergebnis ohne erneuten POST. Kein allgemeiner Daten-Cache und keine Persistenz in Storage/URLs. Logout, Identitäts-/Berechtigungswechsel und Reload verwerfen diesen lokalen Zustand; ein HTTP-Abbruch beweist keinen Rollback. Bei unbekanntem Ergebnis vor Neuanlage serverseitig klären.
- Bekannte Ablehnungen 400/403/404/409/422 erlauben Korrektur; ein bereits ungewisser Versuch bleibt auch bei späterer Ablehnung ungewiss. Netz-/Serverfehler, unerwartete oder unpassende Bestätigungen und Idempotenzkonflikte erlauben nur dieselbe manuelle Wiederholung. Kein neuer Vorgang aus einem ungeklärten Ergebnis. Nach Rückkehr zur Bearbeitung eines verworfenen Seitenentwurfs werden Katalogpositionen frisch geladen und Bestandskunden müssen erneut ausgewählt werden.
- Erfolg erst nach plausibler, zur Anfrage passender Antwort: Auftrags-/Kunden-ID, Rechnungsnummer, tatsächlicher Servertermin, Priorität sowie Rechnungs-/Zahlungs-/Restbeträge. Preise und Positionssummen werden auf Konsistenz geprüft; gültige serverseitige Preisänderungen werden akzeptiert und gegenüber der Vorschau kenntlich gemacht. Nullrechnungen können serverseitig bereits bezahlt sein. Erst nach bestätigtem Erfolg ist „Neue Auftragsannahme“ möglich. Die Anzeige ist die Bestätigung dieses Vorgangs, keine aktuelle Rechnungsdetailansicht nach späteren Änderungen.
- Bestehende Rollen ADMIN/MANAGER und Memory-only-Authentifizierung bleiben erhalten. 401 beendet die Sitzung ohne Navigationsfalle; 403 bleibt eine fachliche Ablehnung ohne Logout. Keine Backend-Code-, Schema-, Berechtigungs- oder Endpunktänderung.

Automatisch ausgeführt: Frontend 974/974 Tests in 37 Dateien (Baseline 933/933), beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Neu geprüft: Anfragevertrag, Schlüssel/Byte-identische Wiederholung, Ablehnung/Ungewissheit, Empfangsdatenprüfung, Doppelklicks, DOM-Bestätigung, echte Router-/Auth-/Interceptor-Integration mit simuliertem HTTP, Seitenwechsel und 401/403. Backend zuletzt 437/437 in 33 Klassen; für diesen reinen Frontend-Schritt nicht erneut ausgeführt. Kein Live-Browser-/API-Nachweis, keine Mutation der normalen Datenbank, keine Migration, kein Staging oder Commit durch den Agenten.

### Manuelle Abnahme 09.3.3 (offen)

Achtung: Der neue Bestätigungsbutton speichert tatsächlich. Nur synthetische Kundendaten und eine noch nicht vergebene lokale Testtelefonnummer verwenden.

1. Als ADMIN oder MANAGER neuen Testkunden, mindestens eine Leistung und NORMAL/unbezahlt aufnehmen. Vor Bestätigung darf kein Auftrag entstehen. In der Prüfansicht bestätigen, Doppelklick prüfen; Erfolg muss Auftrags-/Kunden-ID und Rechnungsnummer mit korrektem Betrag/Rest zeigen. Backend-Daten kontrollieren: ein Kunde, passendes Konto, ein Auftrag und eine Rechnung.
2. Über „Neue Auftragsannahme“ denselben Kunden suchen/auswählen und eine weitere Aufnahme mit EXPRESS/voll bezahlt bestätigen. Kunde/Konto werden wiederverwendet, Termin/Zuschlag/Zahlung/Rest stimmen mit Serverdaten überein.
3. Bekannten Konflikt (z. B. bereits vergebene Telefonnummer bei Neukunde) prüfen: kein falscher Erfolg, Korrektur möglich. Bei gezielt simulierter verlorener Antwort denselben Vorgang wiederholen; im Netzwerk Body und Idempotency-Key unverändert, keine zweite Anlage. Eine bloß offline vor Versand blockierte Anfrage beweist noch keine Wiederholung nach bereits erfolgtem Commit.
4. Innerhalb derselben Anmeldung weg- und zurücknavigieren: bestätigter Vorgang bleibt sichtbar und wird nicht erneut gesendet. Logout/Neuanmeldung zeigt keine alten Personendaten. Reload beendet wie bisher die Memory-only-Sitzung; bei ungeklärtem Speichern zunächst den Serverzustand kontrollieren.

Nächster Schritt: Nutzerabnahme von 09.3.3; danach Git-Befehle mit englischer Commitnachricht und anschließend separat abgestimmter Integrationsabschluss 09.3.4. Vollständige Rechnungsdetail-/PDF-Ansicht gehört zu 09.4.

## 09.3.2 vom Nutzer abgenommen (12. Dezember 2026)

Nutzer bestätigt „Alles funktioniert korrekt. 09.3.2 ist genehmigt, wir können committen.“ Damit sind Validierung, exakte Preisvorschau, Priorität/Zahlungswahl und Prüfansicht ohne Speichern manuell vom Nutzer abgenommen. Dies ist Nutzer-Evidenz, keine zusätzliche vom Agenten beobachtete Browser-/API-Prüfung. 09.3.3 (atomarer POST/Speicherung) bleibt ausstehend und erfordert einen eigenen Auftrag.

Beide context/AGENTS sowie README/HELP abgeglichen. Reiner Dokumentationsnachtrag; keine erneuten Anwendungstests. Letzter ausgeführter Stand bleibt Frontend 933/933 in 36 Dateien plus beide TypeScript-Prüfungen/Build erfolgreich, Backend vorherige 437/437 in 33 Klassen (für 09.3.2 nicht erneut ausgeführt). Keine Datenbankmutation, Migration, Staging-/Commitaktion durch den Agenten.

Git-Lage vor Abschluss: Frontend-HEAD noch 09.2; akzeptierte 09.3.1-Änderungen bereits gestaged, 09.3.2 daneben ungestaged/untracked. Vorhandenen Index und zusätzliche untracked Nutzerdatei nicht verändert. Befehle daher in zwei Frontend-Commits: zuerst den vorhandenen 09.3.1-Index committen, dann gezielt aktuelle Dokumentation/Aufnahme-/Preisdateien für 09.3.2 adden und committen. Backend-09.3.1 bereits im HEAD, dort nur Dokumentationscommit. Nutzer führt alle Befehle aus; keine erfolgreiche Ausführung behaupten.

## 09.3.2 – Validierung, Preisvorschau, Priorität, Zahlung und Prüfansicht implementiert und abgenommen (12. Dezember 2026)

- Nutzer hat 09.3.2 ausdrücklich zur Implementierung beauftragt, weiterhin ohne Speichern. Bestehende ADMIN/MANAGER-Rollen, /assignments/create, Kundensuche und Illustrationen bleiben erhalten. Keine neuen Backend-Endpunkte, Migrationen, DTO-/Berechtigungsänderungen oder Frontend-Auftrags-/Kunden-/Konto-/Rechnungs-Schreibrequests. 09.3.1 bleibt vom Nutzer abgenommen, 09.3.3 noch nicht implementiert.
- Vollständige Vorprüfung: aktive eigene Sitzung/Mitarbeiter-ID; neue Kundendaten mit bestehenden Namens-/Telefon-/E-Mail-/Adressregeln oder explizit ausgewählter Bestandskunde aus aktuellen Suchergebnissen; gültiger Titel/Beschreibung; erfolgreich geladener Katalog, mindestens eine gültige aktuelle Position, eindeutige positive IDs, Stück-/kg-Mengen und passende Währung/Preise; gültige Priorität und boolesche Zahlungswahl. Bei Fehlern markiert „Angaben prüfen“ die Felder und zeigt eine zugängliche Fehlerliste/aria-invalid. Telefonverfügbarkeit/Archivzustand sind damit nicht reserviert; endgültige Backend-Prüfung beim späteren Speichern bleibt notwendig.
- Neue optionsForm: NORMAL und paid=false als Standard. NORMAL = vorgeschlagener Termin in drei Kalendertagen (inklusive Wochenende); EXPRESS = heute und 50 Prozent Zuschlag auf die gesamte Zwischensumme. Termin ist ein Vorschlag anhand des Browser-Kalenderdatums, kein gespeicherter Servertermin. Bei Eintritt in die Prüfansicht aktualisiert. Checkbox „Bereits vollständig bezahlt“ beeinflusst ausschließlich Entwurf/Vorschau; es wird keine Zahlung protokolliert. Keine Teilzahlungs-/Rabatt-/Steuer-/Transportregeln aus dem Nutzerfoto hinzugefügt.
- Exakte Preisvorschau in intake-preview.ts ohne neue Abhängigkeit: Katalogpreis aus kanonischer Dezimalschreibweise in BigInt-Hundertstel, Menge in Tausendstel; positive HALF_UP-Rundung jedes Positionsbetrags auf zwei Stellen vor der Addition. EXPRESS-Zuschlag ebenfalls HALF_UP auf zwei Stellen, danach Gesamtbetrag. Dieselbe Reihenfolge wie InvoiceService.snapshot. Keine binäre Gleitkomma-Multiplikation, kein Clamping. Einzelbetrag/Zwischensumme/Gesamtbetrag auf 9.999.999.999,99 FCFA begrenzt; ungültige/negative/nichtendliche Preise, unbekannte Währung, doppelte Positionen und Überläufe verhindern eine gültige Prüfansicht.
- Vorschau enthält Positionsbeträge, Zwischensumme, Zuschlag, Gesamtbetrag, als Zahlung vorgemerkten Betrag und Rest. Bei vollständiger Zahlungswahl vorgemerkt=Gesamt und Rest=0, sonst vorgemerkt=0. Nullpreis bleibt zulässig. Beispiel 500 FCFA × 2: NORMAL 1.000,00; EXPRESS 1.500,00. Beispiel kg 1.250,50 × 1,250: Positionsbetrag 1.563,13. Backend-Preise/Beträge bleiben nach späterer Speicherung maßgeblich; Vorschau ist ausdrücklich nicht verbindlich oder gespeichert.
- Lokale Prüfansicht erst nach vollständiger Validierung: normalisierte Kundenangaben/Kunden-ID, eigener Mitarbeiter, Titel/Beschreibung, Leistungen/Mengen, vorläufige Beträge, Priorität, Termin und Zahlungswahl. Keine separate Route/URL mit Personendaten, kein Speichern-Button, kein Submission-Service/Idempotenzschlüssel in diesem Schritt. Zurück zur Bearbeitung behält sämtliche Eingaben. Review-Snapshot ist an Sitzungsidentität/Version und vollständigen Entwurfs-Fingerprint gebunden; Änderungen machen die alte Ansicht unzugänglich. Formulare/Schreibhandler sind in der Prüfansicht nicht bedienbar.
- Dirty-Guard/Reload-Hinweis umfasst jetzt auch alleinige Prioritäts-/Zahlungsänderungen. Logout/Rollen-/Kontowechsel kann nicht von Entwurfsbestätigung blockiert werden und entfernt die alte Review-/Zahlungs-/Prioritätsauswahl. Keine Persistenz in LocalStorage/URLs und keine stillen Schreibwiederholungen.
- Tatsächlich ausgeführt: Frontend-Baseline **883/883**, abschließend gezielt **95/95** Aufnahme-/Preis-/Integrationstests, vollständige Regression **933/933 Tests in 36 Dateien** (50 neue Fälle), beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Tests prüfen exakte Rundungs-Grenzen/Overflow/Nullpreis, kg/Stück, Tages-/Jahreswechsel, ungültige und fehlende Angaben, bestehenden/neuen Kunden, Darstellung, zurück zur Bearbeitung, ungültige Priority/Payment-Werte, Snapshot-/Sessionverlust und wiederholtes Review ohne Schreibrequests. Backend-Code unverändert; 437/437 ist der vorherige, hier nicht erneut ausgeführte Prüfstand. Keine neue Live-Browserprüfung oder manuelle Nutzerabnahme.
- Wichtige Arbeitsbaumlage: zu Beginn waren die akzeptierten Frontend-Änderungen von 09.3.1 bereits im Index, aber noch nicht committet. Index nicht verändert; neue 09.3.2-Änderungen ungestaged, neue Preisdateien untracked bis zum bewussten späteren Add. Vorhandene zusätzliche untracked Nutzerdatei unangetastet. Kein Staging/Commit durch den Agenten. Backend war vor der Dokumentationspflege sauber.
- Beide context/AGENTS sowie README/HELP gepflegt. Keine Datenbankmutation, Migration oder Erweiterung des Bild-Uploads/Katalogmanagements. **09.3.2 implementiert, automatisch geprüft und vom Nutzer manuell abgenommen.** Nächster Schritt nach Nutzerabnahme ist 09.3.3 mit atomarem POST und Idempotenz-/Fehler-/Erfolgsbehandlung nach gesondertem Auftrag.

### Manuelle Abnahme 09.3.2 (noch offen)

1. Innerhalb der angemeldeten App als ADMIN/MANAGER Auftragsannahme öffnen. Ohne Kunde/Position „Angaben prüfen“ anklicken: Fehlerliste, keine Prüfansicht oder Datenanlage. Ungültige Telefonnummer oder Stückmenge 1,5 ebenfalls prüfen.
2. Gültigen neuen Kunden erfassen oder Bestandskunden suchen und bewusst auswählen. Leistung und Menge hinzufügen; NORMAL/EXPRESS wechseln und Vorschau kontrollieren (bei Testpreis 500 × 2: 1.000,00 bzw. 1.500,00 FCFA). Zahlung standardmäßig nicht ausgewählt; bei Auswahl volle Vormerkung/Rest 0, weiterhin keine Speicherung.
3. „Angaben prüfen“: Kunde, Titel, Mengen, Beträge/Priorität/Zahlungswahl stimmen. Ansicht weist auf Entwurf und vorläufige Beträge/Termin hin und hat keinen Speicherknopf. „Zurück zur Bearbeitung“ erhält Angaben; Menge ändern und erneut prüfen zeigt neue Werte.
4. Verlassen bei geändertem Entwurf abbrechen/bestätigen, Logout aus Prüfansicht darf nicht blockieren. Erneute Anmeldung beginnt ohne alte Kunden-/Zahlungsdaten. Keine neue Kunde-/Auftrag-/Rechnungs-/Zahlungsanlage durch diese Frontend-Prüfung. Preise des realen Katalogs nicht nur für die Abnahme verändern.

## 09.3.1 vollständig vom Nutzer abgenommen (12. Dezember 2026)

Nutzer bestätigt „Alles funktioniert korrekt. 09.3.1 ist genehmigt, wir können committen.“ Damit ist der vereinbarte Umfang einschließlich Auftragsannahme-Entwurf ohne Speichern, Kundenauswahl/Suche, illustrierter Leistungsauswahl, V20-Bildschlüsseln sowie ergänzter ADMIN-Bildzuordnung in App/Postman manuell vom Nutzer abgenommen. Die Bestätigung ist Nutzer-Evidenz, keine zusätzliche vom Agenten beobachtete Browser-/API-Prüfung.

Beide context/AGENTS, Frontend README, Backend HELP sowie Postman-/Asset-Anleitungen zur Abnahme abgeglichen. Reiner Dokumentationsnachtrag; keine neuen Anwendungstests. Letzter tatsächlich ausgeführter Prüfstand bleibt Frontend 883/883 in 35 Dateien plus beide TypeScript-Prüfungen/Produktionsbuild und Backend 437/437 in 33 Klassen erfolgreich. Keine neue Datenbankmutation oder Migration durch den Agenten; aus der Nutzerabnahme keine ungesondert beobachtete Datenbankkonfiguration ableiten.

Keine Staging-/Commitaktion durch den Agenten; Nutzer erhält getrennte englische Git-Nachrichten/Befehle für Frontend und Backend. Nächster vorgeschlagener Schritt ist 09.3.2 Validierung/Preisvorschau/Priorität/Zahlung/Prüfansicht nach eigenem Auftrag. Auftrags-/Kunden-/Konto-/Rechnungsspeicherung im Frontend bleibt noch ausstehend (09.3.3); Kapitel 09.3 insgesamt ist damit nicht abgeschlossen.

## Ergänzung 09.3.1 – ADMIN-Bildzuordnung in App und Postman (11. Dezember 2026; am 12. Dezember vom Nutzer abgenommen)

- Nutzer fragt nach Zuordnung bestehender Leistungen und möchte dies auch in der App beginnen. Ergänzung implementiert: als ADMIN auf Leistungen bei einer Zeile „Bild zuordnen“, eines der 34 Motive wählen, lokale Vorschau prüfen und „Bildzuordnung speichern“ bestätigen. Abbrechen schreibt nichts. Keine allgemeine Leistungs-/Preisverwaltung, Bild-Uploads oder automatische Zuordnung eingeführt. Auftragsannahme bleibt Entwurf ohne Schreibrequests.
- Neuer ADMIN-only PATCH `/api/jobs/{id}/illustration` mit ausschließlich `{illustrationKey}` und JobResponse-Antwort. @NotNull-Enum-DTO, positive ID, Controller/Service-PreAuthorize sowie bestehende SecurityConfig. Service erwirbt dieselbe Datenbank-Zeilensperre wie Katalogpflege/Archivierung und setzt nur den Schlüssel. Name, Beschreibung, Preis, Einheit und Historie werden nicht aus einem alten Frontend-DTO zurückgeschrieben. 400 ungültig/fehlend/null, 404 fehlende/archivierte Leistung, 401 anonym, 403 Nicht-ADMIN. GENERAL ist ein bewusstes Zurücksetzen.
- Frontend zentralisiert Schreibrecht in ACCESS_POLICY.jobManagement (ADMIN). Anzeige-/Handlerrichtlinien und sichere positive IDs geprüft. Nur ein Editor, Vorschau aus lokaler Allowlist, keine unveränderten/ungültigen/parallel ausgelösten PATCHes. Während Speichern sind konkurrierende Aktionen/Refresh gesperrt. Erfolg nur bei passender Leistungs-ID und passendem Schlüssel; danach GET der vollständigen Liste, keine erfundene lokale Erfolgszeile. Bestätigter Erfolg und fehlerhaftes Nachladen werden getrennt angezeigt.
- Session-/Rollenwechsel, Logout, Destroy beenden/verwerfen alte Editorzustände; verspätete Antworten gehören zur ursprünglichen Sitzung. Dirty-Navigation wird bestätigt, auch bei laufendem/ungewissem Schreiben mit Hinweis, dass Client-Abbruch keinen Server-Rollback garantiert. Logout/401 wird nicht blockiert. Bei Netzwerk-/5xx-/unplausibler Bestätigung kein automatischer oder per unverändertem Editor erneut ausgelöster Schreibversuch; gespeicherten Zustand bewusst per GET prüfen. Keine optimistische Versionsprüfung für konkurrierende Bildabsichten eingeführt; die zuletzt erfolgreich gesperrt gespeicherte Zuordnung gilt.
- Postman: zusätzliche `postman/JobFlow-illustration-assignment.postman_collection.json` mit vier manuell auszuführenden Schritten (ADMIN-Identität, Katalog, Bild-PATCH, GET-Verifikation). Bestehende lokale Umgebung mit baseUrl/staffToken verwenden; jobId nach Katalogansicht bewusst wählen und jobIllustrationKey z. B. SHIRT setzen. JSON und alle Skripte lokal syntaktisch geprüft; keine API-Aufrufe/Mutation durch diese Prüfung. Die ältere PUT-Möglichkeit bleibt kompatibel, für reine Bildpflege ist PATCH empfohlen.
- Ausgangsprüfstand aus 09.3.1: Frontend 859/859, Backend 426/426. Gezielt nach Router-Ergänzung 94/94 Frontendfälle erfolgreich (danach weitere Policy-/Bestätigungsfälle ergänzt), gezielt Backend Katalogsuite 62/62. Abschließend **883/883 Frontend-Tests in 35 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; vollständige Backend-Regression nach clean **437/437 Tests in 33 Klassen**, keine Fehler/übersprungenen Tests. Rollen/abgelehnte Seiteneffekte/Geschäftsfelder, ungültige Schlüssel, Archivgrenzen, Preview/Cancel, doppelter Send, ungewisse/fehlzugeordnete Bestätigung, Fresh-GET/GET-Fehler, 401/403, Sitzung und echte Routerguards geprüft. Keine neue Migration zusätzlich zu V20.
- Beide context/AGENTS, README/HELP, Postman-Anleitung und Asset-README abgeglichen. Keine normale Datenbankmutation, neue Bildgenerierung, agentenbeobachtete Browserprüfung, manuelle Nutzerabnahme, Staging oder Commit. 09.3.1 einschließlich dieser Ergänzung wartet auf Abnahme; keine Auftrags-/Kunden-/Konto-/Rechnungsspeicherung vorgezogen.

Manuell: aktuellen Backend-Stand starten, als ADMIN Leistungen öffnen, „Bild zuordnen“ für eine entbehrliche Testleistung öffnen; SHIRT wählen und zunächst Abbrechen (keine Änderung). Erneut wählen und speichern: neues Bild bleibt nach Aktualisieren erhalten; Name/Preis/Einheit unverändert. In der Auftragsannahme frisch laden/zurückkehren und Bild prüfen. MANAGER/EMPLOYEE/ACCOUNTING lesen weiter ohne Zuordnungsbutton. Postman-Beispiel: PATCH `/api/jobs/12/illustration`, Body `{"illustrationKey":"SHIRT"}`, Content-Type application/json und ADMIN-Bearer; ID 12 durch die reale gewählte Leistungs-ID ersetzen. Für neutralen Rückweg GENERAL wählen.

## 09.3.1 – Auftragsannahme-Entwurf mit Illustrationen implementiert (11. Dezember 2026; am 12. Dezember vom Nutzer abgenommen)

- Nutzer hat alle drei offenen Vorschläge und die feste Bildzuordnung genehmigt: eigener Menüpunkt „Auftragsannahme“, eine Formularseite mit Abschnitten und späterer Prüfansicht, Annahme nur ADMIN/MANAGER. 09.3.1 ausdrücklich zur Implementierung beauftragt, zunächst ohne Speichern. Neue lazy Route `/assignments/create` mit bestehendem Auth-/roleGuard und ACCESS_POLICY.assignmentIntake; Menü verwendet dieselbe Policy. EMPLOYEE/ACCOUNTING/CUSTOMER/anonym erhalten keinen Annahmezugriff. Eigener Mitarbeiter wird aus der Sitzung übernommen; fehlende employeeId blockiert das Formular/Requests.
- Reactive-Forms-Entwurf: Neuer Kunde mit Vor-/Nachname, lokaler 9-stelliger Telefonnummer (+221 als fester Hinweis), optional E-Mail/Adresse; oder bestehender Kunde über GET /api/customers/search?q=&page=&size=10. 300-ms-Entprellung, mindestens zwei Suchzeichen, Seitenwechsel, bewusste Auswahl mit Name/Telefon/ID, Lade-/Fehler-/Leerzustände, manuelles Retry. Neue Suche verwirft alte Treffer/Selektion und beendet alte Requests. Wechsel des Kundentyps bestätigt das Verwerfen vorhandener Kundendaten, Auftrag/Positionen bleiben erhalten.
- Auftragstitel vorbelegt „Wäscheauftrag“, Beschreibung optional. Vollständiger vorhandener Leistungskatalog per GET /api/jobs mit Bildkarten, Beschreibung, Einheit und Preis in FCFA; Auswahl je Leistung höchstens eine Zeile, Menge editierbar und Position entfernbar. Stück nur positive ganze Mengen; kg ab 0,001 mit maximal drei Nachkommastellen und maximal neun Vorkommastellen. Keine freien Preise oder erfundenen Katalogeinträge. Refresh mit ausgewählten Positionen bestätigt deren Verwerfen, damit kein alter Katalogstand als aktuell erscheint.
- **Kein Speichern:** kein Assignment-/Customer-POST, keine Konto-/Rechnungsanlage, keine Idempotenzschlüssel, Zahlungs-/Prioritätswahl oder Prüfansicht in diesem Teilschritt. Enter/Submit wird abgefangen. Sichtbarer Hinweis „Entwurf – noch nicht gespeichert“. Nur Katalog-/Kundensuche-GETs. Die später genehmigten Geschäftsregeln werden erst in 09.3.2/09.3.3 umgesetzt.
- Entwurfsnavigation: Bestätigung beim Verlassen geänderter Entwürfe, vor Browser-Reload nativer Hinweis. Logout/Sitzungsverlust blockiert keine Bestätigungssperre und verwirft Entwürfe. Keine LocalStorage-/Token-/Kundendatenpersistenz. Session-/Rollen-/Identitätswechsel verbergen alte Daten sofort, beenden Requests und setzen Formulare zurück; späte Antworten werden der ursprünglichen Sitzung zugeordnet.
- Nutzerfoto mit französischer Tätigkeitsliste als fachliche Bildreferenz gelesen. Es enthält Kleidungs-/Textilarten und Zusatzleistungen, nicht nur Waschen/Bügeln. Firmen-/Kontaktinformationen nicht übernommen. **Keine automatische Anlage der Foto-Leistungen, keine Preise/TVA 18 %, Teilzahlungen, kostenlose Abholung, Repassage- oder Express-Sonderregeln aus dem Foto importiert.** Bestehende Backend-Regeln bleiben unverändert; Größen-/Mehrteiler-Varianten dürfen ein Motiv teilen.
- 34 echte Illustrationen mit dem eingebauten image_gen erzeugt (Skill imagegen angewendet): Kleidung einschließlich Anzug/Hemd/Hose, Bazin/Super100/Wax/Djellaba/Khamiss, Sportkleidung/Schuhe, Haushaltstextilien/Teppich/Sofa, Abholung/Lieferung/Express sowie Waschen/Bügeln/Trocknen/Falten und neutrales Motiv. Alle auf Übersichtsbögen visuell geprüft. Lokale optimierte 640px-WebP-Dateien unter `public/images/jobs/`, zusammen rund 1,06 MB; Originalgenerierungen unverändert außerhalb des Repositorys. Vollständige final verwendete Prompts und Zuordnungsvorschläge in `public/images/jobs/README.md`. Keine externen Bild-URLs oder Laufzeit-Bilderzeugung.
- Stabile `illustrationKey`-Zuordnung in Job-Entity, Create/Response-DTO und Frontend-Whitelist. Neue Flyway V20 ergänzt NOT-NULL-Spalte mit GENERAL-Default und Datenbank-Check für alle 34 Schlüssel. Keine automatische Namensheuristik: Name darf sich ändern, Schlüssel bleibt derselbe. Legacy-POST erhält GENERAL; Legacy-PUT ohne Schlüssel erhält vorhandene Zuordnung. ADMIN kann über vorhandenen POST/PUT einen Schlüssel setzen, ungültige Schlüssel werden 400/DB-seitig abgelehnt. Lese-/Schreibrollen bleiben unverändert. **Bestehende normale Katalogeinträge bleiben bis zur bewussten Zuordnung GENERAL**; keine Datenmutation oder normale Migration durch den Agenten.
- Gemeinsame Bildkomponente in Katalogliste und Annahme: passende Alt-Texte, feste lokale Allowlist (auch unbekannte/URL-/Prototype-Schlüssel fallen neutral zurück), neutraler Bild-Fallback und textueller Platzhalter bei Ladefehlern. Alle 34 Schlüssel stimmen zwischen Backend und Frontend überein; alle 34 Dateien nachweislich im Produktionsbuild. Postman-Request 02a für neue Hemd-Testleistung enthält SHIRT; vorhandene Einträge werden dadurch nicht geändert. Hinweise zur ADMIN-Zuordnung in Postman-Anleitung und Asset-README.
- Baselines tatsächlich ausgeführt: Frontend 761/761, Backend 389/389. Gezielt abschließend **179/179 Frontend-Fälle in 8 Dateien**, Backend **53/53** (51 Katalog-/Bild-Vertragsfälle plus 2 PostgreSQL-Migrations-/Constraintfälle) erfolgreich. Vollständiges Frontend **859/859 Tests in 35 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Vollständige Backend-Regression: 426/426 Tests in 33 Klassen nach clean erfolgreich, keine Fehler oder übersprungenen Tests. Neue PostgreSQL-Migration ausschließlich auf dedizierten Testdatenbanken angewandt; keine Anwendung gestartet oder normale Datenbank verändert.
- Tests prüfen DOM-Eingaben/Auswahl/Mengen, Paging/Debounce/Abbruch, veraltete Antworten, Confirm/Cancel, Session-/Logout-Reset, Dirty-Guard, Rollen, keine Schreibrequests/Submit, Bildschlüssel/Fehlerfallback sowie Legacy-Zuordnung und ungültige Schlüssel. Ein bestehender XSS-Test wurde an echte erlaubte Illustrationsbilder angepasst: injiziertes img[src=x]/onerror bleibt verboten. Anfängliche Standard-Python-Laufzeiten enthielten Pillow nicht; vorhandene gebündelte Runtime für Bildoptimierung/Prüfbögen genutzt, keine Projektabhängigkeit installiert.
- Alle sechs bestehenden Projekt-Markdown-Dateien, Postman-Anleitung und neue Asset-Dokumentation gepflegt. Keine neue Live-Browserprüfung, manuelle Nutzerabnahme, Staging oder Commit. 09.1/09.2 bleiben abgenommen; **09.3.1 implementiert und automatisch geprüft, Nutzerabnahme offen**. Nächster Schritt nach Abnahme: 09.3.2 Validierung/Preisvorschau/Priorität/Zahlung/Prüfansicht; erst 09.3.3 atomaren POST ergänzen.

### Manuelle Abnahme 09.3.1

1. Backend/Frontend mit aktuellem Stand starten (V20 wird beim Backend-Start durch Flyway auf dessen konfigurierter Datenbank angewandt). Als ADMIN/MANAGER „Auftragsannahme“ öffnen; Name des eigenen Mitarbeiters und Entwurfshinweis sichtbar. Als EMPLOYEE/ACCOUNTING kein Annahme-Menü; Leistungen weiterhin lesbar.
2. Neue Kundendaten erfassen; keine Speicherung/Rechnung. Auf Bestandskunde wechseln, Abbrechen der Verwerfwarnung prüfen; dann bestätigen. Nach mindestens zwei Suchzeichen Treffer, nächste Seite und bewusste Auswahl testen, sofern passende Testkunden vorhanden sind. Keine realen Kundendaten im Chat teilen.
3. Mindestens zwei vorhandene Leistungen am Bild auswählen, Menge ändern und eine entfernen; dieselbe Leistung nicht doppelt hinzufügen. Stück 1,5 muss als ungültig erscheinen, bei kg ist 1,250 zulässig (lokale Browsereingabe ggf. 1.250). Ohne zugeordneten Schlüssel erscheint bewusst das neutrale Bild. Für passende Motive vorhandene Leistung als ADMIN per PUT mit unveränderten Geschäftsangaben und passendem illustrationKey versehen (z. B. SHIRT für Hemd, TROUSERS für Hose); kein Preisimport aus dem Foto.
4. Verlassen eines geänderten Entwurfs abbrechen/bestätigen; Logout darf nicht blockieren. Erneutes Öffnen startet einen frischen Entwurf. Es gibt keinen Speicherknopf und keine neue Kunde-/Auftrag-/Rechnungsanlage. Vorhandene Illustrationstypen, insbesondere kulturelle Kleidungsstücke, visuell vom Nutzer abnehmen lassen.

## Historische 09.3-Anforderungsabstimmung (11. Dezember 2026; keine Implementierung)

- Nutzerauftrag: zuerst Anforderungen sowie Formular-/Navigationsablauf festlegen. Kein Implementierungsauftrag für 09.3; keine neuen Routen, Formulare, Dienste, API-Änderungen oder Tests in diesem Schritt. 09.1/09.2 bleiben abgenommen. Arbeitsbäume zu Beginn sauber; keine Staging-/Commitaktion durch den Agenten.
- Bestehenden Vertrag geprüft: POST /api/assignments mit genau einer Alternative customerId oder newCustomer, title (nicht leer, max. 255), optionale description (max. 2000), eigener acceptedByEmployeeId, priority, mindestens eine Position jobId/quantity und paid. Das gemeinsame Formular schreibt beim Erfassen nichts. Erst bestätigtes Absenden erstellt die zusammengehörigen Datensätze atomar; kein separater Kunden-/Konto-/Rechnungs-POST.
- **Noch offene Nutzerentscheidungen, ausdrücklich als Fragen gestellt:** (1) eigener Menüpunkt „Auftragsannahme“ oder Dashboard-Button „Neuen Auftrag aufnehmen“; (2) eine Formularseite mit Abschnitten und anschließender Prüfansicht oder getrennte Schritte Kunde/Auftrag/Bestätigung; (3) bestehende Schreibrollen ADMIN/MANAGER beibehalten oder zusätzlich EMPLOYEE mit koordinierter Backend-Erweiterung. Die Leserechte des Leistungskatalogs für ACCOUNTING/EMPLOYEE sind keine Annahmeberechtigung. Ohne Antwort keine Variante als beschlossen behandeln.

Freigabe-Nachtrag (11. Dezember 2026): Nutzer genehmigt die fachlichen Punkte 1 (Kunde), 3 (Priorität/Zahlungsabschnitt), 4 (Prüfen/Bestätigen) und 5 (Speichern/Ergebnis). Punkt 2 erhält ausdrücklich eine bildgestützte Leistungsauswahl: ein verständliches, passendes Bild neben der Tätigkeit soll Wiedererkennung und Auswahl erleichtern. Dies ist eine Anforderungsfreigabe, noch kein Auftrag zur Implementierung des Gesamtformulars. Die separat offenen Entscheidungen zu Einstieg, konkretem Formularaufbau und Annahmerollen wurden dadurch nicht beantwortet.

Bildstil beschlossen (11. Dezember 2026): Nutzer wählt ausdrücklich „einheitliche, leicht erkennbare Illustrationen für jede Tätigkeit“. Die Auswahl Illustration/Foto/Symbol ist damit entschieden. Anforderungen an den gemeinsamen Stil: Tätigkeit visuell eindeutig erkennbar, konsistente Darstellung/Größe, gut erkennbare Motive auch in kleinen Karten; Leistungsname, Beschreibung, Einheit und Preis bleiben als Text erhalten. Neutraler Platzhalter für noch nicht zugeordnete Illustrationen. Keine Fotos oder uneinheitlichen Fremdbilder einführen. Illustrationen selbst sowie die Zuordnung zu konkreten Katalogeinträgen sind noch nicht erzeugt/implementiert; Bildquelle/Assetablage/API-Zuordnung bleiben technisch festzulegen. Diese Stilfreigabe ist kein neuer Implementierungsauftrag und beantwortet die separat offenen Einstiegs-/Formular-/Rollenentscheidungen nicht.

Bildanforderung: Tätigkeit mit passendem Bild zusammen mit Namen, kurzer Beschreibung, Einheit und Preis anzeigen; im Aufnahmeformular ist die Leistung auswählbar und bekommt danach eine Menge. Bilder ergänzen den Text und dürfen Leistungen ohne Bild nicht unbenutzbar machen (neutraler Platzhalter). Vorschlag: kompakte Bildkarten, z. B. Hemd/Bügeleisen für Bügeln und Waschmaschine/Wäsche für Waschen; endgültiges Layout noch nicht vereinbart. Für eine wiederverwendbare Darstellung kann dieselbe Bildzuordnung auch im bereits vorhandenen Leistungen-Menü verwendet werden; diese Erweiterung ist noch nicht implementiert.

Prüfung des Bestands: Job-Entity, JobResponseDto und Frontend-JobResponse besitzen noch kein Bildfeld; keine passenden Projekt-Bildassets gefunden. Zuordnung/Transport/Speicherung müssen bewusst festgelegt werden, keine erfundene Bild-API, automatische Namenszuordnung oder beliebigen externen Bild-URLs verwenden. Die zuvor gestellte Bildartfrage ist durch die Wahl einheitlicher Illustrationen beantwortet. Bildquelle und technische Zuordnung sind noch offen; keine Bilder generiert/heruntergeladen, keine Upload-/ADMIN-Bildpflege implizit zugesagt. Für Pflichtfelder, Rollen, Mengen, Preise, Transaktion und Idempotenz gelten weiterhin die bestehenden Verträge.

### Fachlicher Formularablauf – Punkte 1, 3, 4 und 5 freigegeben; Bildauswahl in Punkt 2 ergänzt

1. **Kunde:** bewusste Wahl „Neuer Kunde“ oder „Bestehender Kunde“. Neuer Kunde: Vor-/Nachname (2–255 Zeichen nach Trim), Telefon neun lokale Ziffern beginnend mit 7, optionale gültige E-Mail/Adresse (je max. 255). Bestandskunde: Suche nach Name/Telefon über vorhandenen GET /api/customers/search?q=&page=&size=, paginierte Treffer, eindeutige Auswahl und sichtbare Zusammenfassung. Kein automatisches Zusammenführen nach Name/Telefon; vorhandenes Profil nicht im Annahmeformular überschreiben. Bei neuem Telefonkonflikt Meldung und bewusste Bestandskundenauswahl, falls zutreffend; interne Telefonnummern bleiben gesperrt. Wechsel des Kundentyps darf keine versteckten Alternativdaten mitsenden.
2. **Auftrag/Leistungen:** Titel (Vorschlag vorbelegt „Wäscheauftrag“, editierbar), optionale Beschreibung; angemeldeter Mitarbeiter automatisch und nicht frei auswählbar. Vorhandenen Katalog verwenden, Leistung/Menge hinzufügen, ändern/entfernen. Mindestens eine Position; Vorschlag gleiche Leistung in einer Zeile zusammenfassen statt doppelte Zeilen. Stück positive ganze Zahlen, kg mindestens 0,001 und höchstens drei Nachkommastellen; Backend-Mengengrenzen beibehalten. Keine freie Preiseingabe, neuen Leistungen oder Rabatte in diesem Schritt. Leerer/fehlerhafter Katalog blockiert gültige Annahme und bietet bewusstes erneutes Laden.
3. **Priorität/Zahlung:** NORMAL als Standard (bestehende Backend-Frist drei Kalendertage); EXPRESS heute mit 50 Prozent Aufschlag auf die gesamte Zwischensumme. Vorläufige Positionen-/Summenübersicht in FCFA; Serverdaten sind nach Speicherung maßgeblich. „Bereits vollständig bezahlt“ optional, Standard nein; keine Teilzahlung, Zahlungsarten- oder Rabattverwaltung ohne eigenen Auftrag.
4. **Prüfen/bestätigen:** lesbare Zusammenfassung von Kunde, Leistungen/Mengen, vorläufigen Beträgen, Priorität/Frist und Zahlungswahl. Zurück zur Bearbeitung speichert nichts. Klarer abschließender Button „Auftrag annehmen und Rechnung erstellen“. Entwurf verwerfen/Verlassen soll bei Änderungen bestätigt werden; keine stillen Datenverluste. Verhalten während laufender/ungewisser Speicherung gesondert implementieren, ohne Logout/Sitzungsende zu blockieren.
5. **Speichern/Ergebnis:** einmaliger Request mit UUID-Idempotency-Key und eingefrorenem Body für neue wie bestehende Kunden. Doppelklicks/parallel ausgelöste Sends sperren; keine automatischen Schreibwiederholungen. Bei ungewissem Netzwerk-/Serverergebnis Schlüssel/Body erhalten und bewusste identische Wiederholung ermöglichen, nicht blind neue UUID erzeugen. Nach bestätigtem Erfolg minimale Erfolgsansicht mit Auftrags-ID/Rechnungsnummer aus der Response und bewusstem „Neuen Auftrag aufnehmen“. Vollständige Rechnungsansicht/PDF/Druck gehört zu 09.4 bzw. eigenem Scope; keine unnavigierbaren Erfolgsknöpfe. Entwürfe und ungewisse Schreibkontexte bleiben zunächst im Speicher; Wiederherstellung nach Reload/Logout ist ohne getrennt vereinbarte Persistenz keine Zusage.

### Vorgeschlagene kleine Umsetzungsschritte – noch nicht gestartet

- 09.3.1: vereinbarten Einstieg/Rollenschutz, Kundentyp/Suche und Katalog-/Positionsformular aufbauen; keine Schreibrequests.
- 09.3.2: vollständige Validierung, Preisvorschau, Priorität/Zahlungswahl, Prüfansicht und Entwurfsnavigation.
- 09.3.3: atomaren POST, Idempotenz-/Fehler-/Sessionbehandlung und minimale Erfolgsanzeige ergänzen.
- 09.3.4: Rollen-/HTTP-/Formular-/Navigation-/Replay-/Stale-Response-Integration und manuelle Nutzerabnahme. Reihenfolge/Teilumfang mit Nutzer abstimmen; kein späteres Kapitel beiläufig vorziehen.

Abnahmeziele des späteren vollständigen 09.3: neuer Kunde wird erst bei Erfolg zusammen mit Konto/Auftrag/Rechnung gespeichert; Bestandskunde/Konto bleiben dieselben; ungültige Auswahl/Mengen verhindern POST; abbrechen schreibt nichts; wiederholte Bestätigung erzeugt keine Duplikate; Konto-/Rollenwechsel verwirft alte Ansichten; Konflikte sind verständlich; Frontend-Beträge werden nach Erfolg durch das Serverergebnis ersetzt. Vorhandene Backend-Rollback-/Concurrency-Sicherung nicht im Client nachbauen.

Beide context/AGENTS und README/HELP aktualisiert. Reine Anforderungs-/Dokumentationsarbeit; keine neuen Anwendungstests, API-Aufrufe oder Datenbankänderungen. Letzter Prüfstand bleibt Frontend 761/761 plus beide TypeScript-Prüfungen/Build und Backend 389/389. Kein Commit durch den Agenten. Nächster Schritt: offene Nutzerentscheidungen in diesen Plan einarbeiten und Anforderungen vor Implementierung verbindlich bestätigen.

## 09.2 – Leistungskatalog vollständig eingebunden und vom Nutzer abgenommen (11. Dezember 2026)

- Nutzer hat den eigenen Menüpunkt „Leistungen“ für alle internen Mitarbeiterkonten ausdrücklich bestätigt. Neue lazy Route `/jobs` unter dem bestehenden authentifizierten ApplicationLayout verwendet roleGuard und ACCESS_POLICY.jobs (ADMIN, MANAGER, EMPLOYEE, ACCOUNTING). Menülink verwendet dieselbe Policy, RouterLink/RouterLinkActive und aria-current. CUSTOMER/anonyme Nutzer sehen keinen Link und werden vor Katalogrequests abgewiesen. Die vorher offene Navigationsfrage ist damit geklärt.
- Vorbereitete JobList/JobService sind jetzt innerhalb der App erreichbar. Unverändert reine GET-Anzeige mit vollständiger nicht paginierter Liste, Einheit Stück/kg und Serverpreis in FCFA. Keine Schreiboberfläche oder neue Backend-Änderung in diesem Abschluss. Vorhandene ADMIN-only Anlage-/Änderungs-/Archivberechtigungen und vorher erweiterte ACCOUNTING-Leserechte bleiben erhalten.
- Neue echte App-/Router-/Auth-/Interceptor-/Service-Integration mit simuliertem HTTP: 12 Fälle prüfen Menübedienung für vier Rollen, aktiven Link/Bearer-Header/API-Vertrag, CUSTOMER/anonym, 401-Logout/403-Sitzungserhalt, Abbruch bei Navigation/Logout, erneutes serverseitiges Laden beim Zurückkehren sowie manuelles Retry/Leerzustand ohne Schreibrequests. Layout um sechs Rollen-/Logoutfälle ergänzt und bestehende ADMIN-Linkanzahl auf fünf angepasst. Session-/Stale-Response-Prüfungen der Komponente weiterverwendet.
- Ausgangsbasis aus unmittelbar vorangehendem 09.2-Schritt: 743/743 Frontend, beide TypeScript-Prüfungen/Build und 389/389 Backend erfolgreich. Gezielt jetzt **90/90** Fälle in fünf Dateien erfolgreich. Abschließend: 761/761 Frontend-Tests in 32 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; lazy job-list-Chunk erzeugt. Backend-Anwendung und -Tests seit der erfolgreichen 389/389-Regression unverändert und für diesen reinen Frontend-Navigationsabschluss nicht erneut ausgeführt.
- Alle sechs bestehenden Projekt-Markdown-Dateien abgeglichen; frühere offene Navigationsnotizen sind historisch. Keine Migration, normale Datenbankmutation, neue Live-Browserprüfung, Staging oder Commit. 09.1 bleibt abgenommen. **09.2 ist implementiert, automatisch geprüft und vom Nutzer manuell abgenommen.** 09.3 noch nicht begonnen; dessen Aufnahme-/Navigationsablauf weiterhin erst nach Nutzeranforderungen umsetzen.

Abnahme-Nachtrag (11. Dezember 2026): Nutzer bestätigt „Alles funktioniert korrekt. 09.2 ist genehmigt, wir können committen.“ Damit ist die manuelle Nutzerabnahme des vereinbarten lesenden Katalogs einschließlich Menüpunkt erfolgt. Keine zusätzliche vom Agenten beobachtete Browser-/API-Prüfung. Beide context/AGENTS und README/HELP abgeglichen; reine Dokumentationspflege, keine erneuten Anwendungstests. Letzter Prüfstand bleibt Frontend 761/761 plus beide TypeScript-Prüfungen/Build und Backend 389/389. Kein Staging oder Commit durch den Agenten; Nutzer erhält getrennte englische Commit-Nachrichten/Befehle. Nächster geplanter Schritt ist 09.3 Auftragsannahme nach eigenem Auftrag und Klärung des gewünschten Formular-/Navigationsablaufs; keine Katalog-Schreiboberfläche als abgeschlossen deklarieren.

### Manuelle Abnahme 09.2

1. Frontend und Backend mit aktuellem Stand starten. Als ADMIN/MANAGER oder Mitarbeiter mit bestehendem internen Konto innerhalb der App anmelden und **Leistungen** anklicken. Menüpunkt ist aktiv, Tabelle zeigt vorhandene Leistungen mit Beschreibung, Stück/kg und korrektem FCFA-Preis. Keine Anlegen-/Ändern-/Löschen-Buttons in diesem lesenden Schritt.
2. **Aktualisieren** anklicken; danach zum Dashboard und über Leistungen zurückkehren: Liste wird frisch geladen. Vorhandene Testdaten genügen, keine zusätzlichen Mutationen nötig. Bei leerem Katalog erscheint „Keine Leistungen vorhanden“; dieser Zustand und Fehler/Retry sind zusätzlich automatisiert geprüft.
3. Falls weitere interne Testkonten vorhanden sind, Menü/Lesen auch als MANAGER, EMPLOYEE und ACCOUNTING prüfen. Für fehlende Rollen keine neuen Konten nur für die Abnahme erzwingen; die Rollenmatrix ist automatisiert abgedeckt.
4. Abmelden: kein Kataloginhalt/geschützter Menüpunkt mehr. CUSTOMER hat keinen Leistungen-Menüpunkt. Direkter Browser-Reload führt wegen beabsichtigter Memory-only-Sitzung weiterhin zur Anmeldung; keine Persistenz oder Login-Rückleitung eingeführt.

## Historische 09.2-Vorbereitung – damalige Navigation offen (11. Dezember 2026)

- Nutzer hat 09.2 beauftragt und präzisiert: alle internen Mitarbeiterkonten dürfen Leistungen lesen; Änderungen/Löschen nur ADMIN. Dies umfasst ADMIN, MANAGER, EMPLOYEE und ACCOUNTING; CUSTOMER/anonyme Nutzer bleiben ausgeschlossen. Kein Schreibformular in diesem lesenden Schritt, vorhandene Backend-Schreibrechte weiter ADMIN-only.
- Backend GET `/api/jobs` und GET `/api/jobs/{id}` um ACCOUNTING ergänzt; keine übrigen Rollen/API-Verträge geändert. Bestehende Katalog-Rollenmatrix angepasst und um 11 Fälle mit signierten JWTs, Archivfilter/DTO/FCFA, leerem Array, anonymen Zugriffen und abgelehnten nichtadministrativen POST/PUT/DELETE ohne Seiteneffekte erweitert. Keine Migration oder normale Datenbankmutation.
- Frontend JobResponse/JobService/JobList mit synthetischen Fixtures erstellt. Unpaginierter GET `/api/jobs` liefert die vollständige Liste, kein erfundenes Page-DTO oder First-20-Limit. Anzeige: ID, Leistung, Beschreibung, Stück/kg und deutscher Preis mit zwei Nachkommastellen/FCFA. Lade-/Leer-/Fehlerzustand, manuelles Aktualisieren/Retry, keine automatische Wiederholung. OnPush/Signals/RxJS und bestehende Auth-/Policy-/Interceptor-Architektur beibehalten; neue ACCESS_POLICY.jobs für vier interne Rollen.
- Sitzungs-/Identitäts-/Rollenwechsel verbergen alte Inhalte sofort. switchMap/Destroy beenden Requests; zusätzliche Session-Zuordnung verwirft verspätete Erfolgs-/Fehlerantworten. Preis/Einheit kommen vom Server; kein Katalog-Schreibzugriff aus der Komponente. Keine neue Abhängigkeit oder globale Locale-Änderung.
- **Noch nicht verdrahtet:** keine neue Route und kein Menüpunkt, weil der Nutzer die Navigation selbst bestimmen wollte. Die konkrete Frage (eigener Menüpunkt Leistungen oder nur spätere Auftragsannahme) steht aus; die bisherige Antwort klärte Berechtigungen. Keine Navigationsentscheidung aus fehlender Antwort ableiten. Die Komponente ist getestet, aber noch nicht innerhalb der Anwendung erreichbar; 09.2 ist daher nicht abgeschlossen oder abgenommen. Nach Entscheidung Einbindung, passende Router/Layout/Interceptor-Integration und erneute betroffene Prüfungen abschließen.
- Tatsächlich ausgeführt: Frontend-Baseline 712/712; gezielt 54/54 einschließlich Policy; vollständige Frontend-Regression **743/743 Tests in 31 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. 31 neue Fälle (Komponente/Service/Policy) prüfen vier erlaubte Rollen, CUSTOMER/anonym, Darstellung/Sicherheit, leere Liste, Fehler/Retry, doppelte Refresh-Aktionen, Destroy, Logout und veraltete Daten. Produktionsbuild bestätigt nicht, dass die noch unverknüpfte Komponente navigierbar ist.
- Backend-Baseline 378/378 erfolgreich; gezielt JobPermissionsIntegrationTest **16/16** erfolgreich. Vollständige abschließende Backend-Regression: 389/389 Tests in 32 Klassen nach clean, keine Fehler oder übersprungenen Tests. Der erste Frontend-Testversuch scheiterte in der Sandbox an verweigerten Bundler-Verzeichniszugriffen; nach Ausführung außerhalb der Sandbox erfolgreich. Kein agentenbeobachteter Live-Browser-/API-Test, keine manuelle Nutzerabnahme, kein Staging/Commit.
- Beide context/AGENTS und README/HELP aktualisiert. 09.1 bleibt vom Nutzer abgenommen. 09.3+ und 07.8.2 nicht implementiert. Nächster Schritt: Navigationsantwort abwarten und 09.2 fertig einbinden; anschließend manuelle Abnahme der lesenden Anzeige innerhalb der angemeldeten App.

## 09.1 vom Nutzer abgenommen (11. Dezember 2026)

Nutzer bestätigt nach manueller Postman-Prüfung „alles funktioniert“. Damit ist 09.1 mit gemeinsamer Kunden-/Konto-/Auftrags-/Rechnungsanlage im vereinbarten Umfang manuell vom Nutzer abgenommen. Dies ist eine Nutzerbestätigung, keine zusätzliche vom Agenten beobachtete Browser-/API-Prüfung. Letzter ausgeführter Anwendungsteststand bleibt Backend 378/378, Frontend vorherige 712/712 plus TypeScript/Build; für diesen Dokumentationsnachtrag keine neuen Anwendungstests.

Beide context/AGENTS, Frontend README, Backend HELP und Postman-Anleitung zur Abnahme aktualisiert. Keine Datenbankmutation, Staging oder Commit durch den Agenten. Nutzer möchte zuerst englische Commit-Nachrichten/Befehle für 09.1; Commits führt der Nutzer aus. 09.2 Leistungskatalog ist der geplante nächste Schritt, noch nicht implementiert. Die Frage nach dessen Navigation wurde gestellt, aber noch nicht beantwortet; keine Frontend-Navigation vorwegnehmen.

## Postman-Nachtrag: leerer Leistungskatalog (11. Dezember 2026)

Nutzer meldet fehlende Leistungen. Collection enthält jetzt 16 Requests: optionaler ADMIN-Request 02a zwischen 02 und 03 erstellt einmalig eine synthetische Stück-Leistung zu 500 FCFA und übernimmt jobId. Danach gemeinsame Abnahme mit 04 fortsetzen. Bestehende Rollen unverändert: nur ADMIN darf Leistungen anlegen; MANAGER darf sie lesen/bei Annahme nutzen. Katalog-POST hat keine Idempotenzgarantie: lokaler Sendevermerk blockiert unbedachte Wiederholung, bei ungewissem Ergebnis erst GET /api/jobs prüfen. 02a bei bestehendem Katalog/jobId überspringen. Keine API-Aufrufe/Datenbankänderungen durch den Agenten; reale Anlage erfolgt erst durch Nutzer-Send. Anleitung/Umgebung und alle sechs bestehenden Projekt-Markdown-Dateien aktualisiert. Anwendungscode und bisherige Anwendungstestergebnisse unverändert; Nutzerabnahme weiterhin offen.

## Postman-Abnahmedaten für 09.1 bereitgestellt (11. Dezember 2026)

- Auf Nutzerauftrag importierbare Postman-Collection mit 15 Requests, leere lokale Umgebungsvorlage und deutsche Anleitung unter `../../jobflow-management-api/jobflow/postman/` erstellt. Keine echten Zugangsdaten/Tokens enthalten; Nutzer trägt Backend-Adresse und bestehende ADMIN-/MANAGER-Zugangsdaten lokal ein. Eigene aktive employeeId und vorhandene Katalogleistung werden per GET übernommen. Keine interne Konto-/Mitarbeiter-/Kataloganlage durch die Collection.
- Neuer synthetischer Kunde wird in Request 04 mit einmal erzeugter Telefonnummer, eingefrorenem Body und UUID aufgenommen. Replay 05 liefert dieselbe Antwort; Konflikte/Validierung 06–09 erwarten 409/400. Request 10 verwendet den Bestandskunden für einen zweiten Auftrag mit eigenem stabilen Schlüssel/Body. Kundenlogin, CUSTOMER-Kontozuordnung, unveränderte Rechnung/Profil und genau zwei eigene Aufträge werden danach geprüft. Staff- und Kundentoken bleiben getrennt. Erneutes Senden regeneriert keine unsicheren Schreibaufträge; ein neuer Abnahmelauf benötigt eine bewusst frische Umgebung.
- Ein vollständiger tatsächlicher Durchlauf schreibt einen Kunden, ein Konto, zwei Aufträge und zwei Rechnungen; paid=false, keine Zahlung/Statusänderung/Löschung und kein automatischer Reset. Zufallstelefonnummer kann bereits belegt sein; keine automatische Konfliktumgehung. Die lokale Umgebung nach Verwendung nicht mit Geheimnissen exportieren/committen.
- Lokal geprüft: beide JSON-Dateien lesbar, 15 eindeutige Requests, 28 JavaScript-Skripte syntaktisch gültig und 26 Assertions im simulierten Ablauf erfolgreich, einschließlich stabiler Schlüssel und getrennter Tokens. Keine HTTP-Aufrufe oder Datenbankänderungen durch diese Erstellung/Prüfung. Kein echter Postman-Import/-Durchlauf oder Nutzerabnahme behauptet; Parallelität/Rollback bleiben Gegenstand der vorhandenen PostgreSQL-Tests. Anwendungscode unverändert; Backend 378/378 und Frontend 712/712 plus TypeScript/Build sind vorherige Ergebnisse, nicht erneut ausgeführt.
- Beide context/AGENTS und README/HELP sowie die neue Postman-Anleitung abgeglichen. 09.1-Abnahme bleibt offen, keine Frontend-Navigation, kein Staging/Commit. Nächster Schritt: Nutzer importiert die beiden JSON-Dateien und führt Requests 01–15 einzeln gemäß Anleitung aus.

## 09.1 – Gemeinsame Backend-Annahme implementiert (11. Dezember 2026; Nutzerabnahme offen)

- Nutzer hat die Backend-Implementierung ausdrücklich beauftragt: Erst bei Bestätigung des gemeinsamen Formulars werden Kunde, Konto, Auftrag und Rechnung gemeinsam dauerhaft gespeichert. Vorher keine gespeicherten Entwurfs-Kunden. Die Frontend-Navigation bestimmt der Nutzer später; in 09.1 wurden keine Frontend-Routen, Formulare oder Navigationsentscheidungen implementiert.
- POST `/api/assignments` akzeptiert den neuen AssignmentIntakeDto: genau eine Alternative `customerId` (bestehender Kunde) oder `newCustomer` (CustomerCreateDto mit firstName, lastName, phone, optional email/address). Alle Auftragsfelder bleiben: title, optionale description, acceptedByEmployeeId (Alias employeeId), optionale priority, mindestens ein jobId/quantity-Eintrag und paid. PUT bleibt beim bisherigen AssignmentCreateDto mit vorhandener customerId; Neuanlage ist kein Korrekturvorgang. Antwort bleibt ApiResponse<AssignmentResponseDto> mit customerId und verschachtelter Rechnung; keine Konto-Geheimnisse.
- Bestehende Kundenvalidierung wiederverwendet: Vor-/Nachname nach Trim 2–255 Zeichen, Telefon exakt neun Ziffern beginnend mit 7 (im Request ohne +221), optionale gültige E-Mail bis 255 Zeichen, Adresse bis 255. E-Mail wird getrimmt/kleingeschrieben, Telefon als +221 normalisiert gespeichert. Vorhandene Telefonnummern in Kunden, Mitarbeitern oder Konten und bestehende Kunden-E-Mails ergeben 409 statt automatischer Zusammenführung oder Überschreibung. Auch archivierte Telefonnummern bleiben reserviert. Bisheriger POST `/api/customers` bleibt aus Kompatibilitätsgründen erhalten; vorhandene Kunden ohne Rechnung können weiter ausgewählt werden.
- Für newCustomer ist der Header `Idempotency-Key` mit UUID Pflicht (fehlend/ungültig: 400). Der gespeicherte Fingerprint umfasst die normalisierten Kunden- und Auftragsdaten. Gleicher Akteur/Schlüssel/normalisierter Inhalt liefert dieselbe gespeicherte Antwort und dieselben IDs; geänderter Inhalt ergibt 409. Standardpriorität NORMAL, äquivalente Dezimalmengen und die bestehende Kundenfeld-Normalisierung werden berücksichtigt. Bestehende customerId-Anfragen behalten ihre bisherigen Fingerprints und dürfen weiterhin ohne Schlüssel gesendet werden; dabei besteht keine Wiederholungsgarantie. Künftiges Frontend soll immer einen Schlüssel verwenden und bei bewusster identischer Wiederholung denselben Schlüssel/Payload behalten, nicht automatisch erneut schreiben.
- Ein äußerer Transactional-Aufruf (Timeout 30 Sekunden) umfasst CustomerService.create, AssignmentService.create, die vorhandene Rechnungs-/Kundenkontoanlage, optionale vollständige Sofortzahlung und IntakeRequest. Alle Services nehmen an derselben Transaktion teil. Späte Fehler rollen auch neuen Kunden, Kundenkonto, Positionen, Auftrag, Rechnung, Zahlungsereignisse und Idempotenzdatensatz zurück. Intern notwendige Speicherreihenfolge/Fremdschlüssel ändern die fachliche Zusage nicht: dauerhaft sichtbar wird alles gemeinsam beim Commit. Die Antwort enthält bereits die Rechnung; niemals einen zweiten Rechnungs-POST anschließen.
- Schutz vor konkurrierenden Schreibvorgängen: vorbestehende Datenbank-Sperrstreifen für Idempotenz, danach bei newCustomer die vorhandene globale PhoneMutationGuard-Sperre, danach eigener neuer Kunde und annehmender Mitarbeiter, danach neuer Auftrag/Rechnung. Der Telefonguard wird über Commit/Rollback gehalten und mit Mitarbeiter-/Kunden-/Telefonanlage geteilt. Kein globaler Telefonguard wird erst nach einer Eigentümersperre hinzugefügt; der neue Pfad nimmt keinen AdminAccessGuard. Bestehende Unique-/FK-Constraints bleiben zusätzliche Absicherung, keine neue Migration oder In-Memory-Sperre.
- Nach Erwerb der Mitarbeitersperre wird der Mitarbeiter ausdrücklich per EntityManager.refresh mit PESSIMISTIC_WRITE neu gelesen: Der vor Sperrerwerb über das Akteurkonto eager geladene Mitarbeiter darf nach paralleler Deaktivierung nicht als veraltetes ACTIVE weiterverwendet werden. Paralleles Archivieren/Deaktivieren nutzt weiterhin die bestehenden Eigentümersperren und ADMIN-Schutzregeln.
- PessimisticLockingFailureException einschließlich übersetzter Sperr-/Deadlockkonflikte wird als HTTP 409 mit allgemeiner Konfliktmeldung behandelt. PostgreSQL kann einen Konflikt weiterhin erkennen und eine Transaktion abbrechen; diese wird vollständig zurückgerollt. Keine pauschale Deadlockfreiheit aller Datenbankzugriffe oder automatischen Schreibwiederholungen behaupten. Getesteter lock_timeout wird nur in der betreffenden Testtransaktion gesetzt, nicht in der normalen Datenbankkonfiguration.
- Berechtigungen bleiben ADMIN/MANAGER und eigene aktive Mitarbeiterzuordnung. Der Intake-Service prüft die Rolle zusätzlich mit PreAuthorize und Eingaben mit Bean Validation. CUSTOMER wird bei der ersten Rechnung automatisch ACTIVE angelegt, vorhandene Konten bleiben dieselben und werden nicht entsperrt. Kundenlogin bleibt Telefonnummer plus Rechnungsnummer, ohne Selbstregistrierung/Passwortanlage. Katalogpreise, Snapshots, EXPRESS-Aufschlag, Eigentümergrenzen und spätere Zahlungsregeln bleiben maßgeblich.
- Prüfungen: Backend-Baseline 341/341 erfolgreich. NewCustomerIntakeIntegrationTest ergänzt 37 Fälle auf dediziertem PostgreSQL mit echten Transaktionen; ADMIN/MANAGER-Erfolge verwenden signierte JWTs, abgelehnte Rollen zusätzlich MockMvc-Security-Kontexte. 118/118 gezielte Fälle aus sechs Klassen erfolgreich: neue Annahme, bestehende Annahme/Idempotenz, Kundenlebenszyklus und Telefon-/Kundenparallelität. Vollständige abschließende Regression nach clean: **378/378 Tests in 32 Klassen**, keine Fehler oder übersprungenen Tests, einschließlich bestehender Security-/PostgreSQL-Concurrency-Suiten.
- Neue Prüfungen umfassen erfolgreiche EXPRESS-/Sofortzahlungsanlage und Kundenlogin, XOR/nested Validierung, Pflichtschlüssel, Rollen, fehlenden Mitarbeiter, späten Rechnungs-Rollback mit anschließender identischer Wiederholung, normalisierten Replay/abweichende Kundendaten, gesperrtes Bestandskonto, Telefon-/E-Mail-Konflikte, PUT-Abgrenzung und alten Fingerprint. Überlappende Transaktionen prüfen gleiche Schlüssel, verschiedene Sperrstreifen bei gleicher Telefonnummer (Commit und Rollback), Konkurrenz zur Mitarbeiteranlage, unsichtbare uncommittete Datensätze, frischen Mitarbeiterstatus nach Deaktivierung sowie echten PostgreSQL-Lock-Wait/Timeout. Wartezustände werden über pg_stat_activity beobachtet; Worker und Wartezeiten sind begrenzt.
- Ein erster neuer Testlauf verwendete versehentlich accepted_by_employee_id statt des bestehenden SQL-Spaltennamens employee_id. Testabfragen korrigiert, ausschließlich dessen synthetische Fixtures in jobflow_test bereinigt, temporären Recovery-Test entfernt und anschließend sauber gebaut. Ein erwarteter MVC-Konflikt innerhalb einer äußeren Testtransaktion wird ausdrücklich rollback-only beendet. Keine normale Anwendungsdatenbank verändert; keine Migration, Live-Browserabnahme, Staging oder Commit. Frontend-Anwendung unverändert; letzter Frontend-Prüfstand bleibt 712/712 plus TypeScript/Build aus 08.5, nicht erneut ausgeführt.
- Alle sechs Projekt-Markdown-Dateien sind gepflegt; HELP bleibt Git-ignoriert. Git diff --check in beiden Repositories ohne Fehler. 09.1 ist implementiert und automatisch geprüft, noch nicht vom Nutzer abgenommen. 09.2+ nicht implementiert; 07.8.2 weiterhin zurückgestellt. Nächster Schritt: Backend-Vertrag/Abnahme gemeinsam prüfen, danach Git-Befehle nach ausdrücklicher Abnahme; keine Frontend-Navigation vorwegnehmen.

### Manuelle Backend-Abnahme 09.1 (noch nicht durchgeführt)

In einer geeigneten Entwicklungs-/Testumgebung mit synthetischen Daten als MANAGER oder ADMIN mit aktiver Mitarbeiterzuordnung arbeiten. Für acceptedByEmployeeId die eigene employeeId aus `/api/auth/me` und für jobId eine gültige Leistung aus GET `/api/jobs` verwenden. Vorhandene Konten/Telefonnummern nicht überschreiben; keine Geheimnisse im Chat teilen.

1. POST `/api/assignments` mit Bearer-Authentifizierung und neuer UUID als Idempotency-Key senden. Body wie unten, IDs und freie lokale Testtelefonnummer ersetzen. Antwort enthält customerId, Auftrags-ID, Rechnung und Rechnungsnummer. Kunde und genau ein CUSTOMER-Konto müssen gemeinsam vorhanden sein.
2. Exakt dieselbe Anfrage mit demselben Schlüssel erneut senden: identische Antwort/IDs, keine weiteren Datensätze. Mit demselben Schlüssel einen Kundennamen ändern: 409, ursprüngliche Daten bleiben bestehen.
3. Für einen weiteren Auftrag newCustomer weglassen und stattdessen die erhaltene customerId senden; neuen Schlüssel benutzen. Neuer Auftrag/Rechnung, derselbe Kunde und dasselbe Konto. Kein separater Rechnungs-POST.
4. Eine neue Kundenerfassung mit der bereits verwendeten Telefonnummer und neuem Schlüssel ergibt 409. Fehlender Schlüssel bei newCustomer oder beide Kundenauswahlen ergeben 400. Der Kundenlogin mit Telefonnummer/Rechnungsnummer kann über den bestehenden Auth-Endpunkt geprüft werden. Rollback und Parallelität sind automatisiert auf PostgreSQL abgedeckt; keine absichtlichen Störungen an normalen Daten nötig.

```json
{
  "title": "Synthetic intake acceptance",
  "newCustomer": {
    "firstName": "Test",
    "lastName": "Customer",
    "phone": "771234567",
    "email": null,
    "address": null
  },
  "acceptedByEmployeeId": 123,
  "priority": "NORMAL",
  "jobs": [{"jobId": 456, "quantity": 1}],
  "paid": false
}
```

## Fachlicher Abgleich: Auftrag, erste Rechnung und Kundenkonto (10. Dezember 2026)

Historischer Planungsstand vom 10. Dezember, durch die obige 09.1-Implementierung überholt; diese Prüfung ersetzte ältere Vorschläge zur direkten Fortsetzung von 07.8.2 oder einem eigenständigen Kunden-Anlegeformular. Kapitel 08 bleibt im vereinbarten Umfang abgeschlossen. In diesem Schritt wurden Anforderungen, Backend-Verträge und vorhandene Testquellen gelesen und die Dokumentation gepflegt; keine Funktionen implementiert, Anwendungstests erneut ausgeführt, Daten verändert oder Commits erstellt.

### Anforderung und tatsächlich vorhandenes Verhalten

- Nutzeranforderung: Ein neuer Kunde entsteht bei Erstellung seiner ersten Rechnung und erhält dabei automatisch sein Kundenkonto. Keine Kunden-Selbstregistrierung. Weitere Aufträge verwenden denselben Kunden und dasselbe Konto.
- POST `/api/assignments` führt bereits Auftragsannahme, Positionen mit serverseitigen Katalogpreis-Snapshots, Rechnungsanlage und optional vollständige Sofortzahlung in einer Transaktion aus. Die Antwort enthält die Rechnung. Das Frontend darf danach nicht nochmals POST `/api/invoices` aufrufen.
- Entscheidende Lücke: AssignmentCreateDto verlangt eine bestehende positive `customerId`. POST `/api/customers` legt bisher nur den Kundendatensatz separat an. Eine atomare Neuanlage von Kunde, Auftrag und erster Rechnung ist daher noch nicht implementiert. Zwei aufeinanderfolgende Frontend-POSTs gewährleisten diese Anforderung nicht.
- InvoiceService ruft bei Rechnungsanlage `UserAccountService.ensureCustomerAccount` auf. Ein neues CUSTOMER-Konto entsteht innerhalb der Rechnungstransaktion; bestehende Konten werden wiederverwendet, nicht automatisch entsperrt oder neu angelegt. Ein Rechnungsfehler rollt auch die neue Kontoanlage zurück. Das beweist noch keinen Rollback eines zuvor separat gespeicherten Kunden.
- Kundenlogin existiert im Backend als POST `/api/auth/customers/login` mit `loginPhone` und `invoiceNumber`, ohne Kundenpasswort/Selbstregistrierung. Konto, Kunde und Rechnung müssen die bestehenden Zugangsregeln erfüllen; Rechnung muss zu diesem Kunden gehören und den Login erlauben. Eine entsprechende Kundenlogin-Oberfläche existiert im aktuellen Frontend noch nicht.
- Auftrag/Rechnung schreiben: ADMIN oder MANAGER. Der annehmende Mitarbeiter muss zum angemeldeten Konto gehören und aktiv sein; ein ADMIN ohne Mitarbeiterzuordnung genügt nicht. EMPLOYEE kann Katalog/Kunden lesen, aber nach aktueller Regel keine Aufträge annehmen. Kunden dürfen nur eigene Aufträge/Rechnungen lesen. Keine Rollenänderung aus diesem Planungsschritt ableiten.
- GET `/api/jobs` liefert den vorhandenen Leistungskatalog. Positionen benötigen gültige jobId und Menge; Stückmengen ganzzahlig, kg mit höchstens drei Nachkommastellen. Preise bleiben serverseitig maßgeblich. NORMAL hat drei Tage Frist, EXPRESS am selben Tag und 50 Prozent Aufschlag; bestehende Rechnungs-/Zahlungs-/Statusregeln beibehalten.
- AssignmentIntakeService unterstützt bereits actorbezogene UUID-Idempotency-Keys: identische Anfrage mit gleichem Schlüssel liefert gespeichertes Ergebnis, abweichende Anfrage 409. Ohne Schlüssel besteht diese Garantie nicht. Die Erweiterung muss neue Kundendaten einschließlich Normalisierung in Transaktion und Fingerprint einbeziehen.
- Vorhandene Quellen AssignmentIntakeIntegrationTest, CustomerLifecycleIntegrationTest und CustomerConcurrencyIntegrationTest prüfen u. a. Preis-Snapshots, Zugriffsrechte, Konto-Wiederverwendung, Rollback und Parallelität des bestehenden Ablaufs. Neue Kundenanlage im Intake wird dadurch noch nicht abgedeckt. Letzter ausgeführter Prüfstand bleibt Frontend 712/712 plus TypeScript/Build und Backend 341/341; in diesem Dokumentationsschritt nicht erneut ausgeführt.

### Vorgeschlagene Reihenfolge – noch keine Implementierungsfreigabe

1. **09.1 – Atomaren Annahmevertrag festlegen und Backend erweitern:** genau eine Kundenauswahl, entweder bestehende customerId oder neue Kundendaten. Neuer Kunde, Auftrag, Rechnung, gegebenenfalls Kundenkonto/Sofortzahlung und Idempotenzdatensatz gemeinsam committen oder zurückrollen. Validierung, normalisierte Telefonnummern, Duplikate, Berechtigungen, bestehende Kontosperren und konsistente Datenbanksperrreihenfolge erhalten. Tests für Rollback, Wiederholung, geänderten Payload, Konflikte und Parallelität ergänzen.
2. **09.2 – Leistungskatalog im Frontend lesen:** Leistungen, Einheiten und Preise als Grundlage für die Annahme. Falls Katalogpflege benötigt wird, deren ADMIN-Umfang separat festlegen.
3. **09.3 – Auftragsannahme im Frontend:** bestehenden Kunden gezielt suchen/auswählen oder neuen Kunden innerhalb derselben Annahme erfassen, Positionen und Priorität wählen, optionale vollständige Sofortzahlung bestätigen. Ein gemeinsamer POST mit Idempotency-Key; kein separates Kunden-Anlegeformular. Bei ungewissem Ergebnis keine blinde automatische Schreibwiederholung; eine bewusste identische Wiederholung muss denselben Schlüssel und Payload verwenden.
4. **09.4 – Annahmeergebnis und Rechnung anzeigen:** bestätigte Auftrags-/Rechnungsnummer, Frist, Positionen, Beträge und Zahlungsstand aus Serverdaten. Drucken/PDF ist gesondert zu vereinbaren und hier nicht als bestehende Funktion behauptet.
5. **09.5 – Auftragsübersicht, Bearbeitungsstatus und spätere Zahlung:** bestehende Backend-Zustandsübergänge und vollständige Zahlung übernehmen; Teilzahlungen nicht beiläufig einführen.
6. **09.6 – Kundenzugang und eigene Ansichten:** vorhandenen Telefonnummer-/Rechnungsnummer-Login im Frontend anbinden, Eigentümergrenzen prüfen; keine Registrierung oder Passwortanlage.
7. **09.7 – Integration und Abnahme des Gesamtprozesses.** Anschließend 07.8.2 Pagination/Suche und weitere Kundenverwaltung nach Bedarf fortsetzen. Minimale Kundensuche für die Annahme gehört bereits zu 09.3.

Vor 09.1 konkret vereinbaren: Pflichtfelder neuer Kunden, Umgang mit Telefonnummerkonflikten und vorhandenen Kunden ohne Rechnung sowie Kompatibilität des bisherigen separaten POST `/api/customers`. Bestehende Daten und Endpunkte nicht ungefragt löschen oder einschränken. Kein automatisches Zusammenführen nach Namen oder Überschreiben vorhandener Kunden. Falls EMPLOYEE Aufträge annehmen soll, ist das eine ausdrücklich zu vereinbarende Berechtigungsänderung.

07.8.1 bleibt implementiert; nur der Leerzustand wurde vom Nutzer bestätigt, eine vollständige manuelle Abnahme mit Kundendaten ist weiterhin offen. Der nächste kleine Schritt ist die genaue Spezifikation von 09.1, nicht die Implementierung von 07.8.2.

## 08.5 – Integration abgenommen, Kapitel 08 abgeschlossen (10. Dezember 2026)

- Nutzer hat 08.5 ausdrücklich beauftragt. Beide Arbeitsbäume zu Beginn sauber. Vereinbarten Grundumfang interner Konten (Liste, Pagination/Suche, Anlage, Kontostatus) gegen bestehende Prüfungen abgeglichen. Anwendungscode, APIs, Schema und Abhängigkeiten unverändert; nur Integrationsprüfungen und Dokumentation ergänzt. 08.1–08.5 sind vom Nutzer abgenommen; der vereinbarte Kapitel-08-Grundumfang ist abgeschlossen.
- Frontend account-workflow.integration.spec.ts um **4 Fälle** ergänzt, Suite jetzt **33/33** erfolgreich. Echte App, Router, AuthService, Interceptor und Services, simulierte HTTP-Transportantworten und Location-History; keine Live-Browser-zu-Backend-Prüfung.
- Zwei vollständige Abläufe (EMPLOYEE/MANAGER): ADMIN-Login → paginierte Mitarbeiterauswahl → Kontoanlage per echtem DOM-Formular → frisch geladene Liste → Suche und Größe 5 → bestätigtes BLOCKED/ACTIVE jeweils mit GET derselben Filter → ADMIN-Logout → neue Sitzung des angelegten Kontos mit korrekter Konto-/Mitarbeiter-ID. Die neue Rolle sieht keinen Konten-Menüpunkt und wird vor Konten-/Anlagerouten ohne Verwaltungsrequests abgewiesen.
- Veraltete Kandidatenauswahl: POST 409 zeigt Konflikt, Passwort leer, keine automatische Wiederholung. Bewusster Refresh kann leere Auswahl anzeigen und entfernt das Formular. Laufende Kontoanlage beim Navigieren zurück zur Liste: POST clientseitig abgebrochen, kein alter Erfolg angezeigt, neue Liste frisch geladen. Das ist ausdrücklich kein Nachweis eines Server-Rollbacks.
- Backend EmployeeWorkflowSecurityIntegrationTest um **2 Fälle** für EMPLOYEE/MANAGER ergänzt, gezielte PostgreSQL-Suite **19/19** erfolgreich: echter ADMIN-Passwortlogin → Mitarbeiteranlage → Kandidatenfilter/Pagination → Kontoanlage → Kandidat verschwindet, Duplikat 409 ohne Zusatzkonto → echter Login der neuen Rolle → Verwaltungszugriffe/Schreibversuch abgelehnt → ADMIN-Suche mit gefilterten Zählern und BLOCKED/DISABLED/PENDING/ACTIVE → neue Sitzung nach Reaktivierung. Original-JWT nach jedem Statuswechsel weiterhin 401, Session-Version viermal erhöht, ADMIN-JWT weiter gültig, Mitarbeiterbeschäftigung unverändert ACTIVE. Geheimnis-/Sitzungsfelder nicht im DTO. Synthetische Fixtures innerhalb dedizierter PostgreSQL-Testtransaktionen mit Rollback; keine normalen Kontodaten verändert.
- Bereits vorhandene Abdeckung weiterverwendet: Rollenmatrix aller fünf Rollen/anonym, Passwort-/UTF-8-Regeln, Session-/Destroy-Abbruch, Kandidatenausschluss einschließlich archivierter Konten, sichere DTOs, Suchsonderzeichen/Paging/History, Bestätigung/Abbrechen/Fehler/Retry, letzte-ADMIN-Sperren und PostgreSQL-Concurrency. Keine unnötige Neuimplementierung dieser Tests.
- Tatsächlich ausgeführte Baselines: Frontend **708/708**, Backend vollständige Regression erfolgreich (**339 Tests**). Abschließend **712/712 Frontend-Tests in 29 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Vollständige Backend-Regression erfolgreich: **341/341 Tests in 31 Klassen, keine Fehler oder übersprungenen Tests**, einschließlich bestehender PostgreSQL-Concurrency-/Security-Prüfungen. `git diff --check` ohne Fehler.
- Alle sechs Projekt-Markdown-Dateien abgeglichen; HELP bleibt lokal ignoriert. Keine neue manuelle Browserprüfung, Produktivmutation, Migration oder Commit durch den Agenten. **Nutzer hat 08.5 und den Abschluss von Kapitel 08 ausdrücklich bestätigt.**
- Manuelle Schlussprüfung innerhalb angemeldeter App: (1) Test-Mitarbeiterkonto wie in 08.3 anlegen, falls nicht bereits vorhanden; alternativ vorhandenes eigenes Testkonto weiterverwenden, keine Duplikate erzwingen. (2) In Kontenliste nach Name/Telefon suchen, Größe/Seite und Browser-Zurück/Vorwärts prüfen. (3) Fremdes Testkonto zunächst BLOCKED wählen und abbrechen; dann bestätigen und wieder ACTIVE setzen: Liste/Filter bleiben aktuell, Login-Flag stimmt. (4) Nach ADMIN-Logout mit dem Testkonto neu anmelden: erlaubte Mitarbeiterfunktionen sichtbar, Kontenverwaltung nicht sichtbar/zugänglich. Normales/eigenes ADMIN-Konto nicht nur zum Test sperren; eigener Logout/letzter ADMIN sind automatisiert geprüft. Keine Zugangsdaten oder Tokens im Chat teilen.
- Grenzen bleiben: keine Rollenänderung/ADMIN- oder ACCOUNTING-Anlage, kein Passwortreset, keine neue Kontoarchivierung oder kundenbezogenen Sonderrechte. Memory-only-Authentifizierung ohne Login-Rückleitung; alte Tokens werden bei Reaktivierung nicht wieder gültig. Keine optimistischen Statusversionskonflikte oder globale Draft-Navigation-Guards. Auswahl/Offset-Seiten können sich parallel ändern; Backend bleibt maßgeblich.
- Nächster Schritt: Git-Befehle für das abgenommene 08.5 und den Kapitelabschluss bereitstellen; Commits führt der Nutzer aus. Kundenweiterentwicklung bleibt bis zu einem neuen Nutzerauftrag zurückgestellt; danach an 07.8.2 anknüpfen oder andere ausdrücklich vereinbarte Ziele verfolgen. Keine noch nicht vorhandenen Kontofunktionen als fertig deklarieren.

Abschluss-Nachtrag (10. Dezember 2026): Nutzer bestätigt „Alles funktioniert korrekt. 08.5 ist genehmigt, wir können Kapitel 08 abschließen und committen.“ Manuelle Nutzerabnahme und Kapitelabschluss dokumentiert. Alle sechs Projekt-Markdown-Dateien abgeglichen; reine Dokumentationsänderung, kein erneuter Anwendungstest. Letzte Evidenz: Frontend 712/712, TypeScript/Build erfolgreich; Backend 341/341. Keine zusätzliche Browserprüfung, Staging oder Commit durch den Agenten. Nicht vereinbarte Kontofunktionen bleiben außerhalb dieses Abschlusses; Kundenweiterentwicklung erst nach neuem Auftrag.

## 08.4 – Kontostatusverwaltung implementiert (10. Dezember 2026; vom Nutzer abgenommen)

- Nutzer hat die Umsetzung beauftragt; beide Arbeitsbäume zu Beginn sauber. 08.1–08.3 und die kompakten Tabellen bleiben abgenommen. Keine Kundenweiterentwicklung, neue Spalte, Migration oder Backend-Anwendungscodeänderung.
- Bestehenden ADMIN-only PUT `/api/accounts/{id}/status` verwendet: Body ausschließlich `{status}`, Erfolgsantwort leer (void), keine erfundene ApiResponse/DTO. IDs sind Konto-IDs, nicht Mitarbeiter-IDs. Kontoanlage/Listenverträge bleiben unverändert.
- Bestehende Semantik beibehalten: ACTIVE aktiv (Login nur mit zulässigem Eigentümer), PENDING ausstehend, BLOCKED gesperrt, DISABLED deaktiviert; drei letzte Status verhindern Login. Backend erlaubt die vier Status, verweigert ACTIVE für inaktive/archivierte Eigentümer, schützt den letzten enabled ADMIN transaktional und erhöht Session-Version bei jedem akzeptierten PUT. Frontend unterdrückt unveränderte Statuswahl, weil selbst ein Backend-No-op die Session-Version erhöht.
- Bedienung direkt im vorhandenen Kontostatusfeld: Button mit aktuellem Status/zugänglichem Aktionsnamen öffnet bestätigbaren Bereich mit Konto-ID, Mitarbeiter, Telefon, aktuellem/neuem Status und Erklärungen. Keine zusätzliche Tabellenspalte. Abbrechen schreibt nichts. Aktivierung bei bekannt inaktivem/archiviertem Mitarbeiter deaktiviert und zusätzlich im Handler abgelehnt. Nullable Bootstrap-Mitarbeiterzuordnung bleibt zulässig wie im Backend.
- Während PUT: Auswahl/Bestätigung und weitere Statusaktionen, Refresh/Filter/Größen-/Seitenbedienung gesperrt; doppelte Bestätigung und Handler-Aufrufe erzeugen keinen zweiten PUT. Suchentwürfe, nicht geladene Liste oder ungültige IDs erlauben keine Statusaktion. ADMIN-Prüfung auch im Handler.
- Fremdes Konto: nach leerer Erfolgsantwort bisherige Zeilen verbergen und dieselbe gefilterte Seite per GET neu laden. Status aus Server-Lesedaten, nicht aus einem konstruierten Mutationsergebnis. q/page/size bleiben. Falls der GET scheitert, getrennte Meldung über bestätigte Statusänderung und Ladefehler; Retry wiederholt nur GET, niemals PUT.
- Eigenes Konto über CurrentUser.accountId erkennen (nicht employeeId). Warnung vor Bestätigung. Nach bestätigtem Erfolg logout ohne nachfolgenden geschützten Listenrequest. Bei letzter-ADMIN-Ablehnung 409 bleibt die Sitzung und der Status unverändert. 401 über bestehenden Interceptor logout; 403 Sitzung erhalten. 400 Eigentümer/Status ablehnen, 404 veraltetes Konto, 0/sonstige Fehler mit unbestätigtem Speicherzustand und Hinweis zum Neuladen. Keine automatischen Schreibwiederholungen.
- Query-/Identitäts-/Berechtigungswechsel und Destroy verwerfen Bestätigung/Schreibzustand und beenden Requests. Späte Erfolgs-/Fehlerantworten werden gegen Session/Benutzerreferenz/Rolle/Filter geprüft. Client-Abbruch garantiert keinen Backend-Rollback; nach unsicherem Ergebnis Liste prüfen. Backend-ADMIN-Lock unverändert. Kein optimistischer Versions-/If-Match-Vertrag für parallele Statusabsichten eingeführt.
- Baselines tatsächlich ausgeführt: Frontend **676/676**, Backend vollständige Regression erfolgreich (**324 Tests**). Gezielt Frontend 31/31 Status-/Servicefälle und anschließend 60/60 mit Workflows erfolgreich. Abschließend **708/708 Frontend-Tests in 29 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. 32 neue Fälle: 24 Komponentenfälle, 7 echte App/Router/Auth/Interceptor-Integrationen mit simuliertem HTTP, 1 Servicefall für leeren Antwortbody.
- Backend nur Tests ergänzt: 15 neue Fälle in EmployeeAccountListContractTest für Rollen und abgelehnte Seiteneffekte, alle vier Status/leerer Antwortbody, JWT-Widerruf/weiter gültiger Actor, Reaktivierung nur mit neuem Token, inaktive/archivierte Eigentümer, Selbständerung/letzten ADMIN sowie ungültige Eingaben/fehlende Authentifizierung. Gezielt **47/47 H2/JWT-Vertragsfälle plus 17/17 bestehende PostgreSQL-AdminAccessIntegrationTest** erfolgreich. Initiale neue JSON-Testliterale wurden vor den erfolgreichen Läufen korrigiert. Vollständige Backend-Regression erfolgreich: **339/339 Tests in 31 Klassen, keine Fehler oder übersprungenen Tests**, einschließlich bestehender PostgreSQL-Integration/Concurrency-Suiten.
- Alle sechs Projekt-Markdown-Dateien gepflegt, HELP bleibt lokal ignoriert. Keine Kontoänderung auf der normalen Anwendungsdatenbank, neue Live-Browserprüfung, manuelle Nutzerabnahme oder Commit durch den Agenten.
- Manuelle Abnahme: als ADMIN innerhalb der App Konten öffnen, bei einem entbehrlichen fremden Testkonto auf den Status klicken; Ziel BLOCKED wählen und zunächst Abbrechen (keine Änderung). Wieder öffnen, BLOCKED bestätigen: nach Neuladen Status BLOCKED/Login Nein. Anschließend ACTIVE bestätigen (bei aktivem/nicht archiviertem Testmitarbeiter): nach Neuladen Status ACTIVE/Login Ja. Suche/Seite müssen erhalten bleiben. Normales/eigenes ADMIN-Konto nicht nur für die Abnahme einschränken; eigener Logout und letzter ADMIN sind automatisiert geprüft. Alte betroffene Tokens bleiben auch nach Aktivierung ungültig; Login mit neuer Sitzung prüfen, falls gewünscht.
- Grenzen: keine Rollenänderung, Passwortpflege oder Archivierung; Mitarbeiterstatus bleibt getrennt. Interne UI bedient nur Konten der internen Liste, während der vorhandene Backend-Statusendpunkt seinen bisherigen allgemeineren Kontoumfang behält. Nächster Schritt: englische Git-Befehle für das abgenommene 08.4 bereitstellen; danach 08.5 Integration/Abschluss. Kundenentwicklung bleibt zurückgestellt.

Abnahme-Nachtrag 08.4 (10. Dezember 2026): Nutzer bestätigt „alles ok genehmigt“. Damit ist die manuelle Nutzerabnahme erfolgt. Beide context/AGENTS und README/HELP abgeglichen; reiner Dokumentationsnachtrag, keine erneuten Anwendungstests. Letzter Prüfstand: Frontend 708/708 plus TypeScript/Build, Backend 339/339 erfolgreich. Keine zusätzliche Browserprüfung oder Commit durch den Agenten. Commits führt der Nutzer aus; 08.5 folgt erst nach neuem Auftrag.

## Vollständige Abnahme 08.3 und Tabellen (10. Dezember 2026)

Nutzer bestätigt: „Die Tabellen sehen jetzt korrekt aus. Auch das Anlegen funktioniert. 08.3 ist genehmigt, wir können committen.“ Kontoanlage und kompakte Konten-/Mitarbeiterüberschriften sind damit manuell vom Nutzer abgenommen. Alle sechs Dokumentationsdateien abgeglichen. Reiner Dokumentationsnachtrag, kein erneuter Anwendungstest. Letzter Prüfstand: Frontend 676/676, beide TypeScript-Prüfungen/Build erfolgreich; Backend 324/324. Kein Staging oder Commit durch den Agenten; Git-Befehle enthalten die genehmigten Tabellenanpassungen. Nächster fachlicher Schritt: 08.4 Kontostatus nach entsprechendem Auftrag.

## Kompakte Tabellenüberschriften (10. Dezember 2026; vom Nutzer abgenommen)

- Nutzer hat die vorgeschlagenen Kurzbezeichnungen einschließlich Entfernen der MA-ID-Standardspalte bestätigt und dieselbe Kürzung für die Mitarbeitertabelle beauftragt.
- Konten: Konto-ID, Mitarbeiter, Login-Tel., Rolle, Konto, Beschäft., MA archiv., Login. Separate Mitarbeiter-ID-Spalte entfällt; sie bleibt unverändert im DTO und als Tooltip am Mitarbeiternamen erhalten. Konto-ID bleibt sichtbar und wird nicht mit Mitarbeiter-ID vermischt.
- Mitarbeiter: ID, Name, Tel.; ADMIN zusätzlich E-Mail, Pos., Status, Aktion. Rollenabhängige Daten/Links unverändert. Vollständige Headernamen stehen jeweils in title und aria-label, insbesondere Kontostatus/Beschäftigungsstatus/Login möglich. Keine Werte gekürzt oder Backend-/Such-/Schreibverträge geändert; horizontales Scrollen bei Bedarf bleibt vorhanden.
- Vorhandene Header-/Zellassertions an den ausdrücklich geänderten Spaltenumfang angepasst; vollständige zugängliche Kontenheader zusätzlich im bestehenden Test geprüft. Keine neuen Tests für diese kleine Darstellungskorrektur angelegt. Frontend 676/676 Tests, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; Backend unverändert, 324/324 ist vorheriger Prüfstand, nicht erneut ausgeführt.
- Alle sechs Projekt-Markdown-Dateien gepflegt. Nutzer bestätigt beide Tabellen und die Kontoanlage ausdrücklich; 08.3 und Tabellenanpassungen sind abgenommen. Keine zusätzliche Browserprüfung oder Commit durch den Agenten.
- Manuell prüfen: Konten- und Mitarbeiterliste öffnen, Kurzbezeichnungen/Tooltips und Tabellenbreite prüfen. Auf schmalen Fenstern kann horizontales Scrollen weiterhin nötig sein. Danach 08.3-Anlageabnahme fortsetzen.

## 08.3 – Mitarbeiterkonto anlegen implementiert (10. Dezember 2026; vom Nutzer abgenommen)

- Nutzerauftrag ausdrücklich erteilt; beide Arbeitsbäume vor Beginn sauber. 08.1/08.2 bleiben abgenommen. Kundenweiterentwicklung weiterhin zurückgestellt. Keine neue Abhängigkeit, Migration oder Änderung an Rollen-/Status-/Archivierungsfachregeln.
- Neuer ADMIN-only GET `/api/accounts/employees/candidates?page=0&size=20` liefert ApiResponse<Page<EmployeeAccountCandidateDto>> mit `id`, `firstName`, `lastName`, `phone`, nach Mitarbeiter-ID sortiert. Auswahlfilter: Mitarbeiter ACTIVE, nicht archiviert, kein zugeordnetes UserAccount (auch archivierte/gesperrte/pending Konten schließen erneute Anlage aus). Konto-/Telefonkonflikte und aktuelle Beschäftigung bleiben beim POST maßgeblich. Ein früherer Auswahlstand ist keine Reservierung.
- Bestehender POST `/api/accounts/employees` verwendet unverändert `employeeId`, `password`, `role` (EMPLOYEE oder MANAGER; Standard EMPLOYEE). Konto wird ACTIVE, Login-Telefon aus Mitarbeiterprofil normalisiert übernommen, BCrypt-Hash gespeichert, Response bleibt UserAccountResponseDto. Employee-ID nun zusätzlich positiv validiert; explizites ADMIN-PreAuthorize an Controller und Service ergänzt. Kein ADMIN-/ACCOUNTING-/CUSTOMER-Konto über diesen Ablauf.
- Frontend lazy `/accounts/create`, erreichbar über ADMIN-Anlegen-Link der Liste; bestehender Parent-roleGuard/ACCESS_POLICY.accounts und zusätzliche Komponentenkontrolle. Listenroute nun pathMatch full. Neue AccountService.candidates/create und getrennte DTOs für Auswahl, Anlageauftrag und Anlageantwort; bestehender Kontenlisten-DTO bleibt unverändert.
- OnPush Reactive Form: Mitarbeiter aus paginierter Auswahl, Rolle EMPLOYEE/MANAGER, Passwort und Bestätigung. Login-Telefon nicht editierbar. Vor/Zurück in Auswahl mit maximal 20 Optionen pro Seite, Refresh/Fehler/Leerzustand. Seiten-/Auswahlaktualisierung leert den Entwurf bewusst; keine Begrenzung auf die ersten 20 Mitarbeiter insgesamt.
- Passwortregeln frontend/backend: nicht blank, 8–64 UTF-16-Codeeinheiten (entspricht Java String/@Size), maximal 72 UTF-8-Bytes. Passwort nicht trimmen/kürzen. Bestätigung muss exakt passen und wird nicht gesendet. Beide Passwortfelder unmittelbar nach Übergabe des POST-Auftrags geleert, auch nach Fehlern neu eingeben; keine Speicherung in URLs, Cache, Dokumentation oder Logs. DOM verwendet type=password und autocomplete=new-password.
- Schicken nur bei aktuellem ADMIN-Kontext, geladener Kandidatenseite, gültigem Formular und Mitarbeiter aus dieser Seite. Keine doppelten Sends während POST oder nach Erfolg, kein automatischer Write-Retry. Erfolg erst nach plausibler Antwort mit passender employeeId/Rolle, positiver sicherer Konto-ID, accountType EMPLOYEE und accountStatus ACTIVE; danach Erfolgsmeldung und RouterLink zur frisch ladenden Kontenliste.
- 400/403/404/409 spezifisch behandelt; 0/sonstige Fehler oder unplausible Antwort melden unbestätigten Zustand mit Hinweis, Kontenliste vor weiterer Anlage zu prüfen. Kandidaten können manuell aktualisiert werden. 401/403 verwenden bestehenden Interceptor. Client-Abbruch ist keine Zusicherung eines Server-Rollbacks.
- Benutzer-/Rollen-/Sessionwechsel beendet laufende Auswahl-/Schreibrequests, löscht Formular/Resultate und verbirgt vorherigen Kontext sofort. Antworten prüfen Benutzerreferenz, Berechtigung und Session-Version zusätzlich; Destroy beendet Requests und leert Formular. Keine Auth-Persistenz/Login-Rückleitung.
- Tatsächliche Baselines: Frontend **639/639**, Backend vollständige Regression erfolgreich (**311 Tests**). Gezielt 76/76 Formular-/Listen-/Workflowfälle und später 58/58 Formular-/Service-/Workflowfälle erfolgreich. Abschließend **676/676 Frontend-Tests in 28 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. 37 neue Fälle: 30 Formular-/Passwortfälle, 5 App/Router/Interceptor-Integrationsfälle, 2 Servicefälle. Bestehende Tests prüfen jetzt den neuen Anlegen-Link statt Link-Abwesenheit; unberechtigte Route-Prüfung umfasst Anlegen.
- Backend EmployeeAccountListContractTest um **13 Fälle** erweitert (gezielt 32/32 Vertragsfälle plus bestehende UserAccountServiceTest erfolgreich): Kandidaten-/POST-Rollenmatrix, Filter/Pagination einschließlich archivierter Konten, Rolle EMPLOYEE/MANAGER, Hashprüfung und tatsächlicher Passwortlogin neu angelegter Konten, Duplikat 409, nach Auswahl inaktiv gewordener Mitarbeiter 403, abgelehnte Rollen, Passwortgrenzen und positive Employee-ID. Echte Filter/signierte JWTs und H2, keine normale Anwendungsdatenbank. Vollständige Backend-Regression erfolgreich: **324/324 Tests in 31 Klassen, keine Fehler oder übersprungenen Tests**, einschließlich vorhandener PostgreSQL-Integration/Concurrency-Prüfungen.
- Alle sechs Projekt-Markdown-Dateien gepflegt; HELP weiterhin lokal ignoriert. Keine Kontoanlage auf der normalen Anwendungsdatenbank oder neue Live-Browserprüfung durch den Agenten. Nutzerabnahme der Anlage und Tabellen nun bestätigt; kein Commit durch den Agenten.
- Manuelle Abnahme: Backend neu starten (neuer Auswahlendpunkt); als ADMIN innerhalb der Anwendung Konten → Mitarbeiterkonto anlegen. Nur aktive Mitarbeiter ohne Konto werden angeboten. Bei Bedarf einen synthetischen Testmitarbeiter über die vorhandene Mitarbeiteranlage anlegen; keine bestehenden Konten zum Test umstellen. EMPLOYEE/MANAGER auswählen, Passwortregeln/Bestätigung prüfen, einmal speichern; Erfolg ohne Passwortanzeige. Zur Kontenliste zurück: neues Konto sichtbar, erneute Auswahl enthält Mitarbeiter nicht mehr. Optional mit diesem eigenen Testkonto anmelden. Keine Zugangsdaten im Chat teilen. Bei fehlenden Kandidaten ist der Leerzustand korrekt.
- Grenzen: Kein globaler Unsaved-Changes-Guard, keine Mitarbeiter-/Rollen-/Passwort-/Statuspflege in diesem Formular, kein Passwortreset oder ADMIN-Anlage. Auswahl kann sich parallel ändern; Backend lehnt unzulässige Anlagen verbindlich ab. Nächster Schritt: Git-Befehle für das abgenommene 08.3 und die Tabellenanpassungen bereitstellen; danach 08.4 Kontostatus konkretisieren. Kundenfeatures bleiben zurückgestellt.

## 08.2 – Pagination und Suche für interne Konten implementiert (10. Dezember 2026; vom Nutzer abgenommen)

- Nutzerauftrag ausdrücklich erteilt; beide Arbeitsbäume zu Beginn sauber. 08.1 inklusive Tabellenformatierung bleibt abgenommen. Interne Konten weiter vor zusätzlichen Kundenfeatures priorisiert; keine Kundenfunktion geändert.
- GET `/api/accounts/employees` unterstützt jetzt optional `q` zusätzlich zu `page`/`size`. Fehlendes/leeres/blankes q behält den 08.1-Vertrag. Sichere EmployeeAccountListDto-Felder und ADMIN-Autorisierung (HTTP plus Controller/Service) unverändert. Bestehender POST und alle Schreib-/Status-/Archivierungsregeln unverändert.
- Teilstringsuche über Mitarbeiter-Vorname, Nachname (ohne Groß-/Kleinschreibung) und gespeichertes Login-Telefon. Rand-Leerzeichen entfernen; LIKE-Sonderzeichen `%`, `_`, `!` als Text maskieren. Keine zusätzliche Telefonnummernnormalisierung, Mehrwortzerlegung, Rollen-/Status-/ID-Suche. Left join erhält Bootstrap-Konten ohne Mitarbeiterzuordnung bei passendem Login-Telefon.
- Suchfilter liegt im Backend vor Pagination/Zählung; weiterhin nur EMPLOYEE-Konten, Konto nicht archiviert, sortiert nach Konto-ID. Kunden/archivierte Konten ausgeschlossen; gesperrte Konten und Konten inaktiver/archivierter Mitarbeiter weiterhin auffindbar. Gefilterte Gesamtzahlen/Seiten statt clientseitigem Filtern einer Teilseite. Keine Schema-/Index-/Flyway-Änderung.
- UI: Suchfeld, Zurücksetzen, Größe 5/10/20/50/100 (Standard 20), Vor/Zurück mit Servergrenzen und einbasierter Anzeige. Neuer Begriff oder Größenwechsel setzt Seite auf 0. Refresh/Retry behält q/page/size; Leerzustand unterscheidet „Keine Treffer“ und „Keine internen Konten vorhanden“. Einzeilige Überschriften/Zellwerte mit horizontalem Scrollen bleiben erhalten.
- URL als angewendeter Filter: q/page/size, ausgelassene Standardwerte, reaktive Queryparameter, Browser-Zurück/Vorwärts. Strikter Parser: Dezimalziffern, nichtnegativer Java-int-Seitenindex, erlaubte UI-Größen; ungültige/mehrfache Werte unabhängig auf Standardwerte, Normalisierung mit replaceUrl, andere Queryparameter/Fragment erhalten. Beispiel `/accounts?q=Fall&page=1&size=5` = zweite Seite.
- Eingabeentwurf wartet 300 ms; neue Eingabe beendet sofort alten Timer/GET und verbirgt alte Zeilen. Erst die angewendete Route lädt HTTP. Leeren/Größe/Seite ohne Suchverzögerung. Verschwundene Seite auf letzte gültige Seite korrigieren und URL ersetzen. Semantisch gleiche Queryparameter ohne doppelte GETs; bewusster Refresh/Retry lädt neu ohne History-Eintrag.
- Bestehender reaktiver Identitäts-/Sitzungsfluss bleibt als äußerer switchMap erhalten, Such-/Ladeaktionen als innerer switchMap. Berechtigungsverlust/Identitätswechsel/Destroy beendet auch Timer; Antworten und fehlgeschlagene Navigation gegen Session/Version/Rolle prüfen. Navigation-Fehler zeigt wiederholbaren Fehler des zuletzt übernommenen Filters. 401/403 nutzt weiterhin echten Interceptor. Keine Auth-Persistenz/Login-Rückleitung.
- Tatsächlich ausgeführte Baselines: Frontend **598/598**, Backend vollständige Regression erfolgreich (**303 Tests**). Gezielt **79/79 Frontendfälle** in vier Dateien, danach zwei weitere Komponentenfälle für Grenzen/Navigationserholung ergänzt. Abschließend **639/639 Frontend-Tests in 27 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. 41 zusätzliche Fälle: 31 Queryparser, 7 App/Router/HTTP-Integrationsfälle, 1 Service und 2 Komponententests.
- Backend EmployeeAccountListContractTest um 8 Suchfälle erweitert: Rollenmatrix, gefilterte Zähler/Folgeseite/Sortierung, interne/archive Filter, eingeschränkte Konten, Telefon/Bootstrap, literale Sonderzeichen, blank/kein Treffer sowie Paging-Validierung. Gezielt 19/19 Vertragsfälle plus bestehende UserAccountServiceTest erfolgreich auf H2 mit echten Filtern/signierten JWTs. Vollständige Backend-Regression erfolgreich: **311/311 Tests in 31 Klassen, keine Fehler oder übersprungenen Tests**, einschließlich vorhandener PostgreSQL-Suiten.
- Alle sechs Projekt-Markdown-Dateien abgeglichen; HELP bleibt lokal ignoriert. Nutzer hat 08.2 mit „Alles funktioniert korrekt“ genehmigt und zum Commit freigegeben. Keine zusätzliche Browserprüfung oder Commit durch den Agenten.
- Prüfanleitung zur inzwischen vom Nutzer bestätigten Abnahme: Backend neu starten; als ADMIN innerhalb angemeldeter App Konten öffnen. Namens-/Telefonteil suchen, Rand-Leerzeichen/Großschreibung und einen Begriff ohne Treffer prüfen; Zurücksetzen. Größe 5 wählen, bei mehr Treffern Weiter/Zurück; URL und gefilterte Zähler prüfen. Browser-Zurück/Vorwärts stellt Suchfeld, Größe, Seite und Ergebnisse wieder her. Aktualisieren behält Filter. Bei höchstens fünf Treffern bleiben Seitenknöpfe am Rand deaktiviert. Keine echten Konten allein zur Prüfung anlegen oder sperren.
- Grenzen: Offset-Seiten können bei parallelen Datenänderungen Zeilen verschieben; Suchwerte stehen in URL/History; Reload verlangt weiterhin Login. Keine Anlage-/Statusänderungs-/Rollen-/Passwort-/Archivierungsaktionen. Nächster Schritt: englische Git-Befehle für das abgenommene 08.2 bereitstellen; danach 08.3 Mitarbeiterkonto anlegen konkretisieren.

Abnahme-Nachtrag 08.2 (10. Dezember 2026): Nutzer bestätigt „Alles funktioniert korrekt. 08.2 ist genehmigt, wir können committen.“ Beide context/AGENTS sowie README/HELP abgeglichen. Reine Dokumentationsänderung, kein erneuter Anwendungstest oder Commit durch den Agenten. Letzter Prüfstand bleibt Frontend 639/639 plus beide TypeScript-Prüfungen/Build und Backend 311/311 erfolgreich. Commits führt der Nutzer aus; 08.3 erst nach neuem Implementierungsauftrag.

## 08.1 – Interne Kontenliste implementiert (10. Dezember 2026; vollständig vom Nutzer abgenommen)

- Nutzer hat die Reihenfolge bestätigt und mit „Ok beginnen wir“ die Umsetzung von 08.1 beauftragt. Interne Konten bleiben vor weiterer Kundenentwicklung priorisiert. Vorhandene uncommittete Kundenimplementierung/Tests und Dokumentation in beiden Arbeitsbäumen erhalten; keine Staging-/Commit-Aktion durch den Agenten.
- Neuer ADMIN-only GET `/api/accounts/employees?page=0&size=20` → ApiResponse<Page<EmployeeAccountListDto>>. Bestehender POST auf demselben Pfad unverändert. SecurityConfig weiterverwenden; zusätzlich PreAuthorize am Controller und Service. Seite >= 0, Größe 1–100, feste Sortierung nach Konto-ID über Paging.of.
- Repository filtert AccountType.EMPLOYEE und `archivedAt IS NULL`; Kundenkonten ausgeschlossen. Gesperrte/deaktivierte/pending Konten und nicht archivierte Konten mit inaktivem/archiviertem Mitarbeiter bleiben sichtbar. Bootstrap-Konten ohne Mitarbeiterzuordnung bleiben mit nullable Mitarbeiterfeldern sichtbar. EntityGraph lädt die Mitarbeiterzuordnung für die Listendarstellung.
- Expliziter neuer sicherer Lese-DTO: `id`, `loginPhone`, `role`, `accountStatus`, `employeeId`, `employeeFirstName`, `employeeLastName`, `employmentStatus`, `employeeArchived`, `loginEnabled`. Keine Entity-Serialisierung, Passwörter, Hashes, Tokens, Versionen oder Kundenbezüge. Vorhandener Anlage-Response-DTO bleibt unverändert.
- `loginEnabled` verwendet dieselbe AccountPrincipal.isEnabled-Auswertung wie die Anmeldung. ACTIVE ist nicht mit Loginfähigkeit gleichzusetzen; Beschäftigung/Archivierung separat sichtbar. Konto-ID und Mitarbeiter-ID getrennt anzeigen. Keine Änderungen an Status-/Rollen-/Archivierungsregeln, kein Schema/Flyway-Schritt.
- Frontend AccountList-Platzhalter durch OnPush-Liste, AccountService, passende Modelle und synthetische Fixtures ersetzt. Bestehende ADMIN-Route/Menü/ACCESS_POLICY unverändert. Tabelle: Konto-ID, Mitarbeiter-ID/Name, Login-Telefon, Rolle, Kontostatus, Beschäftigung, Mitarbeiter archiviert, Login möglich. Nullable Mitarbeiterzuordnung zeigt Gedankenstriche.
- Erste Seite 0 mit maximal 20 Einträgen, sichtbare Zeilen und Backend-Gesamtzahl getrennt. Pagination/Suche/Queryparameter erst in 08.2, keine Anlage-/Status-/Rollen-/Passwort-/Archivierungsaktionen in diesem Schritt.
- Lade-/Erfolgs-/Fehler-/Leerzustände, Refresh/Retry; kein doppeltes Laden während laufendem Request. Reaktiver Sitzungsfluss beendet überholte Anfragen und verbirgt Daten alter Identitäten sofort; Antworten gegen Benutzerreferenz/Rolle/Session-Version prüfen, Cleanup bei Destroy. Bestehender Interceptor: 401 Logout, 403 Sitzung erhalten. Keine Login-Persistenz oder Rückleitung ergänzt.
- Tatsächlich ausgeführte Baselines vor Änderungen: Frontend **559/559**, Backend komplette Regression erfolgreich (vorheriger Stand **292 Tests**). Gezielt Frontend **69/69** in vier Dateien vor sechs weiteren Status-/Archiv-Anzeigefällen; Backend **11/11** neue EmployeeAccountListContractTest-Fälle plus vorhandene UserAccountServiceTest erfolgreich.
- Abschließende Frontend-Regression **598/598 in 26 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Vorhandene Router-/Security-Tests an den echten Listenrequest angepasst; ST14 prüft jetzt Authorization und beantwortet den GET. Neue Frontend-Abdeckung: 27 Komponentenfälle statt bisherigem Erstellungstest, 3 Servicefälle, 10 reale App/Auth/Router/Interceptor-Integration mit simuliertem HTTP (netto 39 zusätzliche Tests).
- Neue Backend-Vertragstests auf H2 mit echten Filtern/signierten JWTs: Rollenmatrix/anonym, exakter DTO-Feldumfang ohne Credentials, ID-Sortierung/Metadaten/Folgeseite, Konto-/Kundenfilter, Status/Owner-Zustände/Loginfähigkeit, fehlender Mitarbeiterbezug, Paging-Validierung, lesender Zugriff ohne Sessionmutation und zusätzliche Service-Autorisierung. Keine manuelle Browserprüfung daraus ableiten. Vollständige Backend-Regression erfolgreich: **303/303 Tests in 31 Klassen, keine Fehler oder übersprungenen Tests**, einschließlich bestehender PostgreSQL-Integration/Concurrency-Suiten.
- Alle sechs Projekt-Markdown-Dateien gepflegt; HELP bleibt lokal ignoriert. Nutzer hat die Funktion von 08.1 bestätigt und zum Commit freigegeben. Auch die korrigierte Tabellenformatierung wurde anschließend vom Nutzer bestätigt. Keine Produktivmigration, echte Kontenänderung oder Commit durch den Agenten.
- Manuelle Prüfung: Backend neu starten (neuer GET), Frontend starten/anmelden; als ADMIN innerhalb der App „Konten“ öffnen. Konto-/Mitarbeiter-ID, Name, Login-Telefon, Rolle, Kontostatus, Beschäftigung und Loginfähigkeit prüfen; Aktualisieren lädt erneut. Andere Rollen sehen keinen Konten-Menüpunkt und dürfen die Route nicht öffnen. Kundenkonten und archivierte Konten fehlen absichtlich. Bei mehr als 20 internen Konten wird zunächst nur die erste Seite angezeigt. Keine bestehenden Konten sperren/deaktivieren nur zum Testen; diese Zustände sind automatisiert geprüft.
- Nächster Schritt: englische Git-Befehle bereitstellen; die noch uncommittete Kundenliste ausdrücklich im Commitumfang nennen; anschließend 08.2 Pagination/Suche konkretisieren. Weitere Kundenfeatures bleiben zurückgestellt.

### Abnahme und Tabellenkorrektur (10. Dezember 2026)

- Nutzer: „Alles funktioniert korrekt. 08.1 ist genehmigt, wir können committen“, zusätzlich Darstellungsmangel gemeldet: Überschriften und Zellwerte, insbesondere Telefonnummern, brechen innerhalb einer Zelle um.
- Ursache im SCSS: `overflow-wrap: anywhere` und auf die Containerbreite begrenzte Tabelle. Korrigiert auf `white-space: nowrap`, inhaltsabhängige Tabellenbreite mit Mindestbreite 100 % und horizontalem Scrollen im vorhandenen fokussierbaren Tabellencontainer. Kein Abschneiden oder Kürzen von Werten; alle Überschriften/Zellwerte bleiben einzeilig. Nur Kontentabelle verändert.
- Funktion und korrigierte Tabellenformatierung sind vom Nutzer vollständig abgenommen. Keine neue Browserprüfung durch den Agenten. Frontend-Regression 598/598, beide TypeScript-Prüfungen und Produktionsbuild erneut erfolgreich. Keine neuen Tests für diese reine Darstellungskorrektur angelegt. Backend unverändert, 303/303 bleibt vorheriger Prüfstand.
- Beide context/AGENTS sowie README/HELP aktualisiert. Kein Commit oder Staging durch den Agenten. Kundenimplementierung und sonstige Arbeitsbaumänderungen erhalten.

Vollständige Abnahme (10. Dezember 2026): Nutzer bestätigt „Die Formatierung sieht jetzt korrekt aus. 08.1 ist vollständig genehmigt, wir können committen.“ Alle sechs Projekt-Markdown-Dateien abgeglichen. Keine erneuten Anwendungstests für diesen reinen Dokumentationsnachtrag. Letzte Evidenz: Frontend 598/598, beide TypeScript-Prüfungen/Build erfolgreich; Backend 303/303. Keine Commits durch den Agenten. Die Git-Befehle umfassen auch die noch uncommittete Kundenlisten-Grundlage einschließlich ihrer Route/Navigation/Tests; dies bedeutet keine vollständige Kundenabnahme mit Daten und keine Fortsetzung der zurückgestellten Kundenfeatures.

## Prioritätsentscheidung und historische Bestandsprüfung vor 08.1 (10. Dezember 2026)

- Ausdrücklicher Nutzerwunsch: zuerst interne Funktionen/Konten fertigstellen, danach die weitere Kundenverwaltung. Damals war nur Bestandsprüfung/Planung beauftragt; die anschließend ausdrücklich angeforderte Umsetzung von 08.1 steht im aktuellen Abschnitt oben.
- 07.7 bleibt abgeschlossen. 07.8.1 Kundenliste bleibt implementiert und automatisch geprüft. Nutzer bestätigt bei leerer Kundentabelle den korrekten Leerzustand „Keine Kunden vorhanden / Es wurden keine Kunden gefunden“. Keine volle manuelle Abnahme mit Kundendaten daraus ableiten. Weitere Kundenentwicklung (07.8.2–07.8.5) zurückgestellt, bestehende Route/Dateien/Tests nicht entfernt.
- Vorhandene uncommittete Kundenimplementierung und Tests in beiden Projekten bleiben erhalten; keine Staging-/Commit-Aktion durch den Agenten. Diese Prüfung verändert nur Dokumentation. Historische Testevidenz bleibt Frontend 559/559, TypeScript/Build erfolgreich sowie Backend 292/292; keine erneuten Tests für diese Bestandsprüfung ausgeführt.

### Historischer Stand der internen Kontoverwaltung vor 08.1

| Bereich | Vorhanden | Fehlend / Konsequenz |
|---|---|---|
| Frontend `/accounts` | Lazy-Route, Menü, ACCESS_POLICY.accounts und roleGuard: nur ADMIN | AccountList enthält nur Überschrift/Platzhalter; kein AccountService, keine Account-DTOs, keine Daten-/Formular-/Statusfunktionen. Komponententest prüft nur Erstellung. |
| Mitarbeiterkonto anlegen | ADMIN POST `/api/accounts/employees`, EmployeeAccountCreateDto und UserAccountResponseDto | Noch kein Frontendformular und keine passende Auswahl aktiver Mitarbeiter ohne Konto. |
| Rollen bei Anlage | EMPLOYEE (Standard) oder MANAGER; andere Rollen werden abgelehnt | Keine Rollenänderungs-API. ADMIN-Anlage bleibt Bootstrap-Prozess; ACCOUNTING kann über diesen Endpunkt ebenfalls nicht angelegt werden. Keine stillschweigende Erweiterung. |
| Konto lesen | Repository kann lesen, Response-DTO für Anlage vorhanden | Kein GET-Verwaltungsendpunkt zum Auflisten oder Abrufen eines einzelnen Kontos. Archivliste ist kein Ersatz für die aktive interne Kontenliste. |
| Kontostatus | ADMIN PUT `/api/accounts/{id}/status`, Body `{status}`, erfolgreiche Antwort ohne ApiResponse-Body; ACTIVE/PENDING/BLOCKED/DISABLED | Keine Frontendbedienung. Statusänderung erhöht Session-Version; Aktivierung abgelehnt bei archiviertem/inaktivem Eigentümer. Letzter zugangsfähiger ADMIN geschützt. |
| Fachliche Sicherheit | Ein Konto je Mitarbeiter/Telefon, Anlage nur für aktive/nicht archivierte Mitarbeiter; BCrypt, Session-Version, AdminAccessGuard | Weiterverwenden, keine eigene Frontend-Zählung als Schutz des letzten ADMIN. Konto-ID != Mitarbeiter-ID. |
| Weitere bestehende API | ADMIN PUT `/api/accounts/{id}/customer-phone-change-permission` und generische Archiv-/Restore-Pfade | Kundenbezogene Sonderberechtigung ist nicht erste Priorität; Archivierung hat eigene Regeln und ist nicht mit Kontosperre gleichzusetzen. |
| Passwort / Rollenpflege | Passwortvalidierung bei Anlage: 8–64 Zeichen, maximal 72 UTF-8-Bytes, nicht leer; Login übernimmt Mitarbeiternummer | Keine Verwaltungsendpunkte für Passwortwechsel/-reset oder Rollenwechsel. Anforderungen und Sicherheitsfolgen dafür separat festlegen; nicht als fertig behaupten. |

- UserAccountResponseDto enthält Kontonummer/id, loginPhone, role, accountType, accountStatus sowie Mitarbeiter-/Kundenbezüge und Namen; keine Passwörter/Hashes ausgeben. Für die neue interne Liste nur AccountType.EMPLOYEE, keine Kundenkonten. Ein künftiger Lesevertrag ist vor Umsetzung zu definieren, nicht bereits vorhanden.
- Fachliche Trennung bleibt verpflichtend: Mitarbeiterprofil, Beschäftigungsstatus, Kontostatus, Rolle, Archivierung und effektive Loginfähigkeit. ACTIVE allein bedeutet bei inaktivem/archiviertem Mitarbeiter keinen möglichen Login. Selbstarchivierung verboten; Einschränkung des letzten enabled ADMIN weiterhin 409. Bestehende Kontostatus-API erlaubt Selbstdeaktivierung nur bei anderem enabled ADMIN; betroffene eigene Sitzung verliert anschließend Zugang.

### Vorgeschlagene nächste Schritte (08 – interne Kontoverwaltung)

1. **08.1 – Vertrag und lesende interne Kontenliste:** ADMIN-only paginierter GET-Vertrag für nicht archivierte Mitarbeiterkonten im Backend, sicheres DTO ohne Credentials; Frontendservice, tatsächliche Liste, Lade-/Fehler-/Leerzustände, Sitzungsprüfung und Rollen-/Vertragstests. Noch kein Endpunkt implementiert. Detail-GET nur ergänzen, wenn der folgende Ablauf ihn benötigt.
2. **08.2 – Pagination und Suche:** stabile Sortierung, serverseitiger Filter nur für interne Konten, Seitengröße/Suche und gegebenenfalls URL-Zustand mit Abbruch überholter Requests. Suchfelder und Semantik vor Umsetzung festlegen.
3. **08.3 – Mitarbeiterkonto anlegen:** aktive Mitarbeiter ohne Konto auswählen (geeigneten Backend-Lesevertrag bei Bedarf ergänzen), EMPLOYEE/MANAGER wählen, bestehende Passwortvalidierung anwenden, Duplikate/Fehler behandeln; keine Passwörter persistieren, protokollieren oder in URLs übernehmen.
4. **08.4 – Kontostatus verwalten:** Bedeutung/erlaubte Übergänge der vier Backendstatus konkretisieren, Bestätigung, exakter PUT-Vertrag ohne erfundenen Response-Body, aktuelle Kontodaten nachladen. Letzter ADMIN, inaktiver Eigentümer, eigene Sitzung und 401/403/409 prüfen.
5. **08.5 – Integration und Abnahme:** interne Kontenliste → Anlage → Login-/Statusfolgen, Rollenmatrix, doppelte Aktionen, Sessionwechsel und ADMIN-Zugangserhalt prüfen; manuelle Abnahme und Git-Befehle.

- Das ist die vorgeschlagene kleinschrittige Umsetzung auf Basis des geprüften Codes, kein bereits implementierter Umfang. Rollenänderung, Passwortreset, eigenständige Kontoarchivierung und kundenbezogene Sonderrechte werden nur nach separater Anforderungsentscheidung ergänzt. Der genannte Grundumfang ist keine vollständige Umsetzung aller denkbaren Kontofunktionen.
- **Unmittelbar nächster Schritt:** Ziele/Vertrag für 08.1 mit dem Nutzer abstimmen und erst nach dessen Implementierungsauftrag beginnen. Anschließend interne Schritte abschließen; danach Kundenentwicklung an 07.8.2 fortsetzen. Nummerierung 07.8 für Kunden bleibt zur Nachvollziehbarkeit erhalten; Priorität hat jetzt 08 intern.

## 07.8.1 – Lesende Kundenliste implementiert (10. Dezember 2026; Abnahme offen)

- Kapitel 07.7 bleibt vollständig abgenommen. Nutzer hat die Ziele für 07.8 Kundenverwaltung und diesen ersten Schritt genehmigt. Ursprünglich vereinbarter Kundenplan (weitere Umsetzung inzwischen zugunsten interner Konten zurückgestellt): 07.8.1 lesende Liste/Vertrag/Rollen; 07.8.2 Pagination/Suche; 07.8.3 Anlegen; 07.8.4 Bearbeiten; 07.8.5 Integration/Abnahme. Archivierung gegebenenfalls separat. Ältere Kapitelplanung im historischen Kontext wird dadurch ersetzt.
- Beide Git-Arbeitsbäume vor Beginn sauber. Backend CustomerController, CustomerService, CustomerMapper, CustomerResponseDto, SecurityConfig, ArchivableRepository und Paging tatsächlich abgeglichen. Kein Backend-Anwendungscode oder Schema verändert, keine Migration/neue Abhängigkeit.
- Vertrag: GET `/api/customers?page=0&size=20` → ApiResponse<Page<CustomerResponseDto>>. Felder `id`, `firstName`, **`lastname`** (genau diese Schreibweise), `email`, `phone`, `address`. E-Mail/Adresse nullable; Telefonnummer wird im gespeicherten Format angezeigt. ID aufsteigend, archivierte Kunden ausgeschlossen. Backend akzeptiert Seite >= 0 und Größe 1–100.
- Listenberechtigung ADMIN/MANAGER/EMPLOYEE; ACCOUNTING/CUSTOMER und anonyme Nutzer dürfen die Verwaltungsliste nicht lesen. CUSTOMER-eigene `/api/customers/me`-Endpunkte sind separat und nicht Teil dieser UI. Backend bleibt maßgeblich.
- Frontend CustomerResponse, CustomerService.findAll, synthetische Fixtures und lazy customerRoutes/CustomerList ergänzt. `/customers` über vorhandenen authGuard/roleGuard und neue ACCESS_POLICY.customers; Menüeintrag „Kunden“ nur für berechtigte Sitzungen. Alle drei erlaubten Rollen sehen dieselben Felder.
- OnPush, Signals/computed, explizite Lade-/Erfolgs-/Fehler-/Leerzustände. Aktualisieren/Retry, tabellarisch ID/Name/Telefon/E-Mail/Adresse; null → Gedankenstrich. Scrollbare Tabelle mit Caption, Region-Label und Tastaturfokus. Keine Schreib-, Such-, Status- oder Archivierungsaktionen.
- Bewusst kleiner Schritt: feste erste Seite 0 mit maximal 20 Kunden, Anzahl `numberOfElements von totalElements` und Hinweis „Erste Seite (maximal 20)“. Backend-Gesamtzahl nicht mit sichtbarer Zeilenzahl verwechseln. Noch keine Seitenbedienung/Suche/Queryparameter; folgt später in 07.8.2, nach den internen Konten.
- Reaktiver Sitzungsfluss mit toObservable, combineLatest, switchMap und takeUntilDestroyed. Identitäts-/Rollen-/Sitzungswechsel verbergen vorherige Daten sofort, bevor Effekte laufen; alte Antworten zusätzlich gegen Benutzerreferenz, Rolle, Session-Version und Berechtigung prüfen. Berechtigungsverlust/Destroy beendet Requests. Doppelte Aktualisierungen während Laden unterdrückt. catchError im inneren Stream erhält Retry; 0/401/403/sonstige Fehler. Der bestehende Interceptor meldet bei 401 ab, bei 403 bleibt die Sitzung.
- Baseline Frontend **513/513** tatsächlich ausgeführt. Gezielt **75/75** in fünf Dateien. Abschließend **559/559 Tests in 24 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. 46 zusätzliche Fälle: 21 Liste, 3 Service, 10 reale App/Router/Auth/Interceptor-Integration mit simuliertem HTTP, 6 Policy und 6 Navigation. Existierende ADMIN-Menüanzahl von drei auf vier angepasst.
- Backend CustomerListContractTest: **8/8** neue Fälle auf dedizierter H2-Testdatenbank mit echten Filtern/signierten JWTs (kein Passwortlogin): Rollenmatrix, anonymer Zugriff, DTO-Schreibweise/null/non-null, sortierte IDs/Archivfilter und Paging-Grenzen. Kein Beleg für neue PostgreSQL-Sperrlogik nötig, da keine Sperrlogik geändert. Vollständige Backend-Regression erfolgreich: **292/292 Tests in 30 Klassen, keine Fehler oder übersprungenen Tests** (bestehende PostgreSQL-Tests eingeschlossen).
- Alle sechs Projekt-Markdown-Dateien gepflegt; HELP bleibt lokal ignoriert. Noch keine manuelle Abnahme, keine neue Live-Browserprüfung und kein Commit durch den Agenten.
- Manuelle Abnahme: innerhalb angemeldeter App „Kunden“ öffnen; Name inklusive Nachname, Telefon, nullable E-Mail/Adresse und Gesamtzahl prüfen. Aktualisieren lädt neu. ADMIN/MANAGER/EMPLOYEE sehen Menü/Liste, ACCOUNTING/CUSTOMER nicht. Bei leerer DB erscheint „Keine Kunden vorhanden“. Noch keine Anlage-/Bearbeitungsaktionen erwarten. Keine realen Daten nur zum Test anlegen.
- Kunden-Fortsetzung zurückgestellt: Leerzustand durch Nutzer bestätigt, volle Prüfung mit Kundendaten offen. Erst interne Konten bearbeiten; danach 07.8.2 Pagination/Suche anhand des vorhandenen `/api/customers/search`-Vertrags fortsetzen. Memory-only-Login bleibt unverändert; keine Login-Rückleitung gewünscht.

## 07.7.4 – Integration abgenommen, Kapitel 07.7 abgeschlossen (10. Dezember 2026)

- Nutzerauftrag: Integration und Abschluss von Pagination/Suche. Beide Arbeitsbäume vor Beginn sauber. Bestehende Tests gegen die vereinbarten Ziele abgeglichen; Anwendungscode, Backend, API und Schema unverändert.
- `employee-workflow.integration.spec.ts` um **14 Fälle IW17–IW23** erweitert. Die Suite verwendet echte App, Router, Location-History, AuthService, Interceptor und EmployeeService; ausschließlich HTTP-Transport und Serverantworten werden simuliert. Keine Live-Browser-zu-Backend-Prüfung in diesem Schritt.
- IW17 (3 Rollen ADMIN/MANAGER/EMPLOYEE): Login → Suche per DOM → Größe 5 → Folgeseite → Browser-Zurück/Vorwärts → Aktualisieren. Exakte Queryparameter, gefilterter Zähler, Rand-Schaltflächen, wiederhergestellte Controls/URL, unveränderte URL bei Refresh und rollenabhängige Spalten. Basisrollen erhalten in den neuen Fixtures ausschließlich Basisfelder und erzeugen keine Admin-Requests.
- IW18 (1): leere Suchtreffer zeigen „Keine Treffer“ ohne falsche Seitenanzeige; Zurücksetzen entfernt Suchfilter und bewahrt Größe 5.
- IW19 (2): Verbindungsfehler 0 und Serverfehler 500; kein automatischer Retry, keine alten Tabellenzeilen, Sitzung erhalten. Bewusster Retry behält q/page/size und URL, lädt wieder erfolgreich.
- IW20/IW21 (6): gefilterte Listen für alle drei Rollen, 401 führt über echten Interceptor zur Abmeldung/Login; 403 erhält Sitzung und Filter und zeigt Berechtigungsfehler ohne automatische Folgeanfrage.
- IW22 (1): tatsächlicher Bearbeiten-Link → Detail-GET → PUT → Browser-Zurück. Gefilterte Listen-URL q/page/size wiederhergestellt, neue Liste vom Service geladen und geänderte Position angezeigt. Der Test wartet das NavigationEnd der History-Navigation explizit ab. Kein neuer Filtermechanismus in Detail-Rücklinks.
- IW23 (1): Logout bricht laufenden Admin-Suchrequest ab; neue EMPLOYEE-Sitzung lädt nur Basisdaten ohne Admin-Links/Requests.
- Bereits bestehend und weiter grün: Suchverzögerung/Abbruch, Parser-/Paging-Grenzen, Normalisierung, History, archivbedingt verschwundene Seite, Session-Zuordnung und Destroy. Keine unnötige Neuimplementierung dieser Abdeckung.
- Tatsächlich ausgeführte Baseline: **499/499**. Gezielt Workflow-Suite **43/43**. Abschließend **513/513 Frontend-Tests in 21 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich; `git diff --check` ohne Fehler. Backend unverändert, in diesem Schritt nicht erneut geprüft; **284/284** aus 07.7.2 bleibt historischer Stand.
- Alle sechs Projekt-Markdown-Dateien gepflegt: beide context/AGENTS, Frontend README, Backend HELP (weiter lokal ignoriert). Kein Commit durch den Agenten.
- **07.7.4 und Gesamtabschluss 07.7 am 10. Dezember 2026 vom Nutzer bestätigt:** „Alles funktioniert korrekt. 07.7.4 ist genehmigt, wir können 07.7 abschließen und committen.“ Manuelle Abnahme vom Nutzer berichtet; keine zusätzliche Browserprüfung durch den Agenten. 07.7.1–07.7.3 bleiben genehmigt.
- Prüfanleitung zur inzwischen vom Nutzer bestätigten manuellen Abnahme: innerhalb angemeldeter Anwendung (1) Namens-/Telefonteil suchen und Größe ändern; bei genügend Treffern Weiter/Zurück. (2) Browser-Zurück/Vorwärts stellt Suchfeld, Größe, Seite und Ergebnisse wieder her. (3) Als ADMIN Bearbeiten öffnen, dann Browser-Zurück: Filter und Seite wieder da, Liste frisch geladen. (4) Nicht vorhandenen Begriff suchen, „Keine Treffer“ prüfen und zurücksetzen; Größe bleibt. MANAGER/EMPLOYEE zeigen weiterhin nur Basisdaten und keine Bearbeiten-Aktion. Bei höchstens fünf Treffern sind deaktivierte Seitenwechsel bei Mindestgröße 5 korrekt; keine echten Daten allein dafür anlegen.
- Unveränderte Grenzen: Memory-only-Authentifizierung; Nutzer will keine Login-Rückleitung. Tests innerhalb der angemeldeten App durchführen, kein vollständiger Reload erforderlich. Offset-Seiten können bei parallelen Änderungen Zeilen verschieben; URL/History enthält Suchwerte. Server-/Netzwerk-/401-/403-Szenarien sind automatisiert geprüft, keine manuellen Fehlerexperimente notwendig.
- Nächster Schritt: englische Git-Befehle für den abgenommenen Abschluss bereitstellen; Commit-Ausführung bleibt beim Nutzer. Ziele für 07.8 gemeinsam festlegen, noch keine Implementierung begonnen.

Abschluss-Nachtrag (10. Dezember 2026): Nutzer berichtet einwandfreie manuelle Funktion und genehmigt 07.7.4 sowie Abschluss/Commit von 07.7. Beide context/AGENTS und README/HELP abgeglichen. Dieser Nachtrag ändert ausschließlich Dokumentation; kein neuer Testlauf, Anwendungscode oder Agent-Commit. Nachweis der letzten automatischen Prüfung bleibt 513/513 Frontend-Tests, beide TypeScript-Prüfungen und Build erfolgreich. Keine Login-Rückleitung gewünscht.

## 07.7.3 – URL-Zustand implementiert (10. Dezember 2026; vom Nutzer abgenommen)

- Nutzer hat diesen Schritt ausdrücklich beauftragt. Frontend-Arbeitsbaum vor Beginn sauber. Kein Backend-Anwendungscode verändert, keine Migration oder neue Abhängigkeit.
- `employee-list-query.ts` parst reaktive ActivatedRoute.queryParamMap-Werte: `q` trimmen; `page` nur Dezimalziffern, nichtnegative sichere Ganzzahl bis Java-int-Maximum 2147483647; `size` nur UI-Auswahl 5/10/20/50/100. Fehlende/ungültige/mehrfache Werte fallen unabhängig auf leeres q, Seite 0, Größe 20 zurück. Führende Nullen werden normalisiert. Seite bleibt nullbasiert, Anzeige einbasiert.
- URL ist Quelle des angewendeten Listenfilters. Router.navigate ändert Queryparameter; erst der Route-Stream lädt die passende Seite. Nur der Eingabeentwurf bleibt bis zur Übernahme lokal. Initiale URL und Zurück/Vorwärts stellen Suchfeld, Größe, Seite und Daten wieder her. Semantisch gleiche Parameter lösen keine doppelten GETs aus; Refresh/Retry laden bewusst neu, ohne History-Eintrag.
- Nach 300 ms Suchpause entsteht ein Historieneintrag; Seiten-/Größenwechsel und Leeren ebenfalls. Überholte Timer/HTTPs werden sofort abgebrochen, alte Zeilen verborgen. Leeren und Größen-/Seitenwechsel ohne Suchverzögerung. Navigation oder Browser-History beendet einen ausstehenden Suchentwurf. Session-Version/Rolle und Destroy-Cleanup bleiben erhalten.
- Kanonische URLs lassen Standardwerte weg: kein `page` für 0, kein `size` für 20, kein leeres `q`. Unbekannte Queryparameter und Fragment bleiben erhalten. Ungültige/mehrfache Werte sowie nicht mehr vorhandene Seiten werden mit replaceUrl korrigiert, statt zusätzliche fehlerhafte History-Einträge anzulegen. Such-/Sonderzeichen kodiert Angular Router; HTTP-Kodierung bleibt im Service.
- Beispiel: `/employees?q=Diop&page=1&size=10` zeigt Seite 2 der Treffer. Die vorherige Seite 1 derselben Suche lautet `/employees?q=Diop&size=10`.
- Abgebrochene ältere Navigationsversuche überschreiben den aktuellen Ladezustand nicht. Bei tatsächlichem Navigation-Fehler zeigt die Liste einen wiederholbaren Fehler; nicht übernommene Parameter erzeugen keine HTTP-Anfrage. Bei synchronen Antworten überschreibt eine ältere URL-Normalisierung keine bereits korrigierte Seitenzahl.
- Tatsächlich ausgeführte Baseline: 453/453 Frontend-Tests. Abschließend **499/499 Tests in 21 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. 46 neue Fälle: 31 Parserfälle, 7 Komponentenfälle, 8 Router-/HTTP-Integrationsfälle. Bestehende Tests an asynchrone Router-Navigation angepasst; HTTP-Abbruch-, Rollen- und Request-Vertragsassertions erhalten. History-Test verwendet Angular Location-Mocks und echten Router mit dem im TestBed explizit eingerichteten Location-Listener; keine neue Live-Browserprüfung behauptet.
- Backend unverändert; 284/284 Backend-Tests aus 07.7.2 sind historischer Stand und wurden für diesen Frontend-Schritt nicht erneut ausgeführt. Alle sechs Projekt-Markdown-Dateien abgeglichen, HELP bleibt lokal ignoriert. Nutzer hat 07.7.3 ausdrücklich genehmigt und zum Commit freigegeben. Kein Commit durch den Agenten.
- Prüfanleitung zur inzwischen vom Nutzer bestätigten Abnahme: innerhalb der angemeldeten Anwendung Liste öffnen; Suchbegriff eingeben und nach der Pause URL prüfen; Größe wechseln und gegebenenfalls Weiter klicken. Browser-Zurück/Vorwärts muss die bisherigen Such-/Seiteneinstellungen und Treffer wiederherstellen. Zurücksetzen entfernt q und page; Größe bleibt erhalten. Aktualisieren ändert die URL nicht.
- Grenzen: Auth bleibt im Arbeitsspeicher. Vollständiger Reload/neuer Tab verlangt weiterhin Login; dieser Schritt führt keine Login-Rücksprunglogik ein. Detail-/Create-Rücklinks werden nicht um eigene Filterweitergabe erweitert; Browser-Zurück stellt die Listen-URL wieder her. Offset-Seiten können bei parallelen Datenänderungen Zeilen verschieben. Suchwerte stehen nun in URL und Browser-History.
- Nächster Schritt: englische Git-Befehle für das abgenommene 07.7.3 bereitstellen; Commit-Ausführung bleibt beim Nutzer. Weiteren Lernschritt danach vereinbaren.

Abnahme-Nachtrag 07.7.3 (10. Dezember 2026): Nutzer bestätigt „07.7.3 ist genehmigt, wir können committen.“ Zuvor ausdrücklich entschieden: Bedienung innerhalb der angemeldeten Anwendung genügt; keine Login-Rückleitung zur angeforderten URL gewünscht. Memory-only-Authentifizierung und Login nach vollständigem Reload bleiben beabsichtigt. Beide context/AGENTS sowie README/HELP zur Abnahme abgeglichen. Reine Dokumentationsänderung, keine erneuten Anwendungstests oder zusätzliche Browserprüfung; Git-Commits führt der Nutzer aus.

## 07.7.2 – Suche implementiert (10. Dezember 2026; vom Nutzer abgenommen)

- Auf Nutzerauftrag Suche zur paginierten Mitarbeiterliste ergänzt. Teilstringsuche nach Vorname, Nachname oder gespeichertem Telefon; Namen ohne Beachtung der Groß-/Kleinschreibung. Führende/nachgestellte Leerzeichen werden entfernt. Keine Suche in E-Mail/Position/Status, keine Mehrwort-Zerlegung oder zusätzliche Telefonformat-Normalisierung.
- Beide bestehenden GET-Listenendpunkte unterstützen optional `q`: ADMIN `/api/admin/employees`, MANAGER/EMPLOYEE `/api/employees`. Unveränderter Page-Vertrag mit gefilterten Zählern und stabiler ID-Sortierung. Leeres/fehlendes `q` liefert bisherige Liste. Archivierte bleiben ausgeschlossen. `%`, `_` und `!` werden für LIKE maskiert und als Text gesucht.
- Bestehender unpaginierter `/api/employees/search?q=...` bleibt aus Kompatibilitätsgründen unverändert; neue UI verwendet ihn nicht. Keine Änderungen an DTOs, Rollenregeln oder Migrationen. Filter beschränkt sich bewusst auf Basisfelder, damit Treffer keinen Rückschluss auf administrative Felder erlauben.
- Suchfeld mit sichtbarem Label, Hinweis, Zurücksetzen und eigenem Leerzustand „Keine Treffer“. Neuer Begriff setzt Seite auf 0 zurück; Seitenwechsel/Größenwahl/Aktualisieren/Retry behalten den Begriff. Zurücksetzen lädt sofort die gesamte Liste mit gewählter Größe.
- Jeder geänderte, getrimmte Begriff löst sofort den äußeren switchMap aus: bisheriger Timer/HTTP-Request wird abgebrochen, alte Zeilen verschwinden. Der neue GET startet nach 300 ms (Timer innerhalb switchMap). Gleicher getrimmter Begriff löst keine weitere Suche aus. Leeren, Navigation, Größenwahl und Retry starten ohne Verzögerung. Session-Version/Rolle vor und nach HTTP geprüft; Destroy beendet Timer und Request. catchError hält Folgeanfragen möglich.
- Baseline dieses Schritts tatsächlich ausgeführt: Frontend 440/440 und Backend 274/274 Tests erfolgreich. Gezielt Frontend 98/98 in drei Dateien; vollständiges Frontend **453/453 in 20 Dateien**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. 13 neue Frontend-Testfälle: 8 Komponenten-, 2 Service- und 3 Integrationstests mit realem Router/Service/Interceptor und simuliertem HTTP-Transport.
- Backend: gezielte 44/44 Tests erfolgreich, darunter 10 neue PostgreSQL-/JWT-Suchfälle für Teiltreffer, Großschreibung, Leerzeichen, sortierte Folgeseite/Zähler, Archivfilter, Telefon, Ausschluss administrativer Suchfelder, literale Sonderzeichen, leere Suche, Paging-Grenzen sowie Rollen/anonyme Requests. CUSTOMER verwendet den vorhandenen signierten JWT-Testweg; sein Rechnungslogin bleibt separat geprüft.
- Vollständige Backend-Regression erfolgreich: **284/284 Tests in 29 Klassen, keine Fehler oder übersprungenen Tests.** Zunächst falschen Zeittyp der neuen Archiv-Testfixture korrigiert, anschließend CUSTOMER-Fixture an vorhandenen Authentifizierungsweg angepasst. Das sind keine verbliebenen Produktfehler.
- Nutzerabnahme am 10. Dezember 2026 mit „Genehmigt“ bestätigt. Keine zusätzliche Browserprüfung oder Commit durch den Agenten. Alle sechs Dokumentationsdateien gepflegt; HELP bleibt lokal ignoriert.
- Für manuelle Prüfung Backend neu starten (neuer optionaler Queryparameter), Frontend starten/anmelden, innerhalb der Anwendung Liste öffnen. Teil eines Namens/Telefons suchen, Großschreibung/Rand-Leerzeichen prüfen, zügig Begriff ändern, nicht vorhandenen Begriff eingeben und zurücksetzen. Bei genügend Treffern vor/zurück und Größe wechseln; Trefferzahl muss zur Suche gehören. ADMIN-Detailspalten bleiben erhalten; MANAGER/EMPLOYEE nur Basisdaten.
- Grenzen: Such-/Seitenzustand lokal, keine URL-Queryparameter; Datenänderungen zwischen Offset-Seiten können Zeilen verschieben. Keine Schema- oder Indexänderung. Nächster Schritt: englische Git-Befehle für das abgenommene 07.7.2 bereitstellen und nächsten Lernschritt vereinbaren.

## 07.7.1 – Serverseitige Pagination implementiert (10. Dezember 2026)

- Nutzerauftrag 07.7 Pagination & Suche; erster kleiner Schritt ist Pagination, Suche folgt nach Abnahme separat.
- EmployeeList verwendet bestehende paginierte Endpunkte: ADMIN `/api/admin/employees`, MANAGER/EMPLOYEE `/api/employees`. Backend-Vertrag bleibt unverändert: nullbasierte Seite, Größe 1–100, Sortierung nach ID, archivierte Mitarbeiter ausgeschlossen.
- Standard Seite 0 / Größe 20. Auswahl 5/10/20/50/100 setzt Seite auf 0 zurück. Vor/Zurück anhand Server-Metadaten; Anzeige einbasiert. Wiederholen/Aktualisieren behalten Seite und Größe. Leere Liste zeigt keine irreführende Seitenzahl.
- Subject → switchMap bricht überholte GETs bei Größenwechsel ab. catchError innerhalb des inneren Streams erhält Wiederholbarkeit; Session-Version/Rolle werden bei Antworten weiterhin geprüft. Destroy räumt Subscription auf. Während Laden keine doppelten Aktualisierungen oder Seitenwechsel; Größenwechsel bleibt möglich. Keine automatischen Schreibwiederholungen.
- Bei geschrumpfter Ergebnismenge wird eine nicht mehr existierende Seite auf die letzte verfügbare Seite korrigiert und neu geladen.
- Baseline Frontend: 429/429. Aktuell **440/440 Tests in 20 Dateien bestanden**, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. 8 neue Komponenten-Testfälle und 3 reale Service/Router/Interceptor-Integrationstests prüfen Navigation, Größenreset, Request-Abbruch, Rollen-Endpunkte, Grenzen, Wiederholung und schrumpfende Datenmenge. HTTP-Transport der Integrationstests ist simuliert.
- Backend-Code unverändert; frühere 274 Backend-Tests sind historischer Prüfstand, in diesem Schritt nicht erneut ausgeführt. Keine neue Browserprüfung durch den Agenten. Nutzer hat 07.7.1 am 10. Dezember 2026 mit „alles korrekt“ manuell abgenommen. Kein Commit durch den Agenten.
- Manuelle Prüfanleitung zur inzwischen vom Nutzer bestätigten Abnahme: nach Anmeldung innerhalb der Anwendung Mitarbeiterliste öffnen, Größe wechseln, Zähler und deaktivierte Rand-Schaltflächen prüfen; bei mehr Datensätzen als Seitengröße vor/zurück wechseln. Mit derzeit fünf sichtbaren Mitarbeitern ist bei Mindestgröße 5 eine einzelne Seite korrekt. Keine echten Daten allein für diesen Test anlegen.
- Grenzen: Pagination-Zustand nur in dieser Komponenteninstanz, noch keine URL-Queryparameter oder Suche. Änderungen zwischen zwei Requests können bei Offset-Pagination zu verschobenen Zeilen führen.
- Nächster Schritt: Git-Befehle für das abgenommene 07.7.1 bereitstellen und Suchanforderungen/API-Vertrag für 07.7.2 festlegen.

## Aktueller Übergabestand und laufende Pflege

Diese Datei liegt im Frontend-Projekt und ist der laufend gepflegte Projektkontext. Die ursprüngliche Übergabe aus Downloads wurde übernommen; die historische Backend-Anlage bleibt als Hintergrund erhalten. Quellcode und tatsächlich ausgeführte Prüfungen bleiben maßgeblich.

Nach jeder Änderung den Implementierungsstand, die ausgeführten Prüfungen und offene Punkte aktualisieren. Nach der Nutzerabnahme den Abnahmestand ergänzen. Implementiert, automatisiert geprüft und manuell abgenommen getrennt dokumentieren. Bei Dokumentationsänderungen genügt eine inhaltliche Prüfung; keine neuen Testergebnisse behaupten. Keine Secrets oder echten personenbezogenen Daten aufnehmen.

Ergänzter ausdrücklicher Nutzerwunsch: Nach jeder Änderung und Abnahme beide `context.md` und beide `AGENTS.md` pflegen; in den Agentdateien eine kurze Dokumentations-Review-Notiz aktualisieren. Betroffene weitere Markdown-Anleitungen ebenfalls abgleichen. Am 10. Dezember 2026 wurde die Freigabe von 07.6.5 in allen sechs Projekt-Markdown-Dateien nachgeführt: Backend AGENTS/context/HELP und Frontend AGENTS/context/README. README enthält Proxy-Start und tatsächliche Integrationstests statt eines nicht konfigurierten `ng e2e`-Aufrufs. Backend HELP bleibt lokal ignoriert. Reiner Dokumentationsabschluss, keine Anwendungscodeänderung oder erneute Tests.

Auf Nutzerauftrag wurden die Projektanweisungen aktualisiert: bestehende Frontend-`AGENTS.md` um Architektur-, Sitzungs-, ADMIN-/Archivierungs- und Prüfregeln erweitert; Backend-`AGENTS.md` neu angelegt. Beide verankern die Kontextpflege und berücksichtigen ausdrücklich die bereits erteilte Autorisierung für mehrere Schritte oder beide Projekte. Reine Dokumentationsänderung, keine neuen Anwendungstests. Die damalige offene fachliche Abnahme von 07.6.4 wurde inzwischen wie unten dokumentiert bestätigt.

Der Nutzer hat die aktualisierten Projektanweisungen mit „genemigt“ freigegeben. Diese Dokumentationsfreigabe ist in beiden Kontextdateien festgehalten; die anschließende fachliche Abnahme ist separat dokumentiert. Dokumentations-Commits bestätigt: Backend `2dbf4e0`, Frontend `2d3af96`.

### 07.6.1 – ID- und Routing-Schritt umgesetzt und abgenommen

- `employee-route-id.ts`: `parseEmployeeRouteId(string | null): number | null` akzeptiert ausschließlich Dezimalziffern und positive sichere Ganzzahlen. Führende Nullen sind erlaubt. Fehlende Werte, Leerzeichen, Vorzeichen, Null, Dezimal-/Exponential-/Hexadezimalschreibweise und unsichere Zahlen werden abgelehnt. 23 Testfälle.
- Dynamische Lazy-Route `/employees/:id/edit`, nach der statischen `create`-Route. Autorisierung über den bestehenden `roleGuard` und `ACCESS_POLICY.employeeManagement`; kein neuer Guard.
- Neue OnPush-Komponente `EmployeeEdit` mit TS/HTML/SCSS. `ActivatedRoute.paramMap` → `map(parseEmployeeRouteId)` → `distinctUntilChanged()` → `toSignal(..., { initialValue: null })`. Tatsächlicher Code verwendet im `map` den Zugriff `params.get('id')`. Anzeige der ID oder „Ungültige Mitarbeiter-ID.“; noch kein HTTP-Abruf und kein Formular.
- Parameterwechsel aktualisieren die ID auch bei wiederverwendeter Komponenteninstanz. `toSignal` übernimmt das Subscription-Cleanup.
- EmployeeList: `canEditEmployee` prüft Authentifizierung und `employeeManagement`. Nur ADMIN sieht die Aktionsspalte und pro Zeile einen Bearbeiten-Link mit `[routerLink]="['/employees', employee.id, 'edit']"`. Zugänglicher Linkname enthält den Mitarbeiternamen.
- Tests prüfen sichere IDs, ADMIN-Zugriff, Ablehnung aller anderen Rollen und anonymer Nutzer, Komponentenwiederverwendung, gültige/ungültige Parameterwechsel, zeilenbezogene Links und Ausblenden nach Logout. Ein Router-Harness-Klicktest prüft Navigation von der Liste zur Edit-Seite bei erhaltener Sitzung.

### Verifizierter Stand am 9. Dezember 2026

- Baseline vor 07.6.1: 226/226 Tests in 17 Dateien unabhängig ausgeführt und erfolgreich.
- Nach ID-Prüfung: 249/249 Tests in 18 Dateien erfolgreich.
- Nach dynamischer Route: 256/256 Tests erfolgreich.
- Nach Bearbeiten-Links und Klicktest: **261/261 Tests in 18 Dateien erfolgreich**; beide TypeScript-Prüfungen (`tsconfig.app.json`, `tsconfig.spec.json`) und Produktionsbuild erfolgreich. `git diff --check` ohne Whitespace-Fehler.
- Der Angular-Compiler scheiterte beim ersten Baseline-Lauf an Sandbox-Dateirechten. Erneute Ausführung mit Genehmigung außerhalb der Sandbox war erfolgreich; das war kein fachlicher Testfehler.
- Nutzer hat den zuletzt beschriebenen Stand zum Commit freigegeben („super wir können commiten“). Keine getrennten Einzelprotokolle aller manuellen Rollenprüfungen vorhanden. Für diese Teilschritte wurden keine Mutationsexperimente ausgeführt.
- Commit im Repository bestätigt: `1687825 Add admin-only employee edit route and navigation links`. Arbeitsbaum vor Anlage dieser Kontextdatei sauber. Keine automatischen Commits durch den Agenten.

### Erkenntnis zur manuellen Abnahme

Token und Benutzerinformationen liegen ausschließlich im Arbeitsspeicher. URL-Eingabe in der Adresszeile, Reload oder ein neuer Tab starten die Anwendung neu und führen ohne Sitzung zu `/login`. Die erste manuelle Anleitung zum direkten Öffnen der Edit-URL war deshalb unvollständig. Nach dem Login innerhalb der Anwendung über Mitarbeiterliste → Bearbeiten navigieren; `RouterLink` erhält die Sitzung. Dieses Verhalten nicht durch ungefragte Token-Persistenz ändern.

### Nächster kleiner Implementierungsschritt

08.1–08.5 sind abgenommen, Kapitel 08 ist im vereinbarten Grundumfang abgeschlossen. Git-Befehle bereitstellen, danach weitere Ziele gemeinsam vereinbaren. Weitere Kundenentwicklung bleibt zurückgestellt. 07.8.1 bleibt implementiert; Nutzer bestätigt den Leerzustand, volle Abnahme mit Daten offen. Neue Reihenfolge und geprüfter Iststand stehen oben.

### 07.6.4 – Nutzerentscheidung vor Umsetzung (historischer Anforderungsstand)

Die folgenden Punkte halten die Entscheidung vor Beginn fest. Die inzwischen implementierte Lösung und der aktuelle Prüfstand stehen im Abschnitt „07.6.4 – implementiert“ weiter unten.

- Vor der Implementierung hat der Nutzer eine ausführliche Anforderungsbeschreibung verlangt. Danach ausdrücklich entschieden: **Selbstarchivierung soll gesperrt sein**, begründet mit dem Erhalt mindestens eines ADMIN mit Systemzugang.
- Für die Archivierungsaktion eigenen Employee-Datensatz über `CurrentUser.employeeId` erkennen (nicht `accountId` mit Employee-ID vergleichen). UI-Hinweis und unmittelbarer Ausführungscheck; keine eigene DELETE-Anfrage. Ein verbindliches Verbot muss auch im Backend und für sämtliche Archivierungseinstiege gelten; Frontend allein reicht nicht aus.
- Weitergehendes fachliches Ziel: Durch Verwaltungsaktionen darf nicht der letzte anmeldungsfähige ADMIN verloren gehen. Selbstarchivierungsverbot allein garantiert dies nicht. Auch Beschäftigungsstatus, Kontostatus, Archivierung und mögliche Rollenänderungen müssen gemeinsam betrachtet werden. Die Implementierung muss sich an den tatsächlichen Backend-Anmeldebedingungen orientieren (ADMIN-Rolle, aktives/nicht archiviertes Konto und aktiver/nicht archivierter Mitarbeiter).
- Bestehende Lücke transparent halten: 07.6.3 erlaubt derzeit noch die eigene Deaktivierung mit anschließendem Logout. Diese kann den letzten ADMIN-Zugang schließen. Die bisherige Freigabe dieser Implementierung ist keine Erfüllung der neuen Zugangserhalt-Anforderung.
- Ein transaktionssicherer Backend-Schutz muss konkurrierende Änderungen verschiedener ADMINs berücksichtigen; ein ungesperrtes Zählen oder ein ausschließlich frontendseitiges Verbot genügt nicht. Konkrete Architektur, betroffene Änderungswege und Tests vor Umsetzung gemeinsam festlegen. Keine neue Zugangs-Garantie behaupten, bevor sie implementiert und geprüft ist.
- Dieser Eintrag dokumentiert die Nutzerentscheidung und die daraus folgende offene Sicherheitsanforderung. Noch keine Änderung am Frontend-/Backend-Verhalten, keine neuen Tests ausgeführt.

### 07.6.1 – administrativer Ladefluss implementiert und freigegeben

- `EmployeeEdit` injiziert zusätzlich `EmployeeService` und `AuthService`. `combineLatest` verbindet die validierte Routen-ID mit `toObservable` eines lokalen Sitzungs-Computed (Benutzerreferenz, Session-Version, aktuelle ADMIN-Berechtigung).
- `switchMap` ruft ausschließlich `findDetailsById(id)` auf. ID-, Identitäts- und Berechtigungswechsel beenden die alte Subscription. Ungültige IDs und unberechtigte Sitzungen erzeugen keinen HTTP-Request. `toSignal` übernimmt das Cleanup bei Destroy.
- Zustandsmodell: `loading`, `invalid`, `denied`, `success(employee)`, `error(message)`. Eine zusätzliche Anzeigeprüfung gleicht ID, aktuelle Berechtigung, Benutzerreferenz und Session-Version ab; alte Detaildaten werden auch vor der nächsten Effekt-Ausführung verborgen.
- `catchError` liegt innerhalb des inneren HTTP-Streams, damit nach HTTP-Fehlern weitere Parameterwechsel funktionieren. Meldungen für 0, 401, 403, 404 und sonstige Serverfehler. Der globale 401-Interceptor bleibt unverändert; Komponententests verwenden bewusst keinen Interceptor, dessen Verhalten separat getestet wird.
- Responsive, rein lesende Detailanzeige: Vorname, Nachname, Telefon, E-Mail, Position und Beschäftigungsstatus. Nullable Felder zeigen `—`; Ladezustand mit `role="status"`/`aria-busy`, Fehler mit `role="alert"`. Kein Formular, PUT, PATCH oder DELETE und kein automatischer Retry.
- Abweichung zum ursprünglichen Kontext korrigiert: `EmployeeDetailResponse.employmentStatus` war lokal als `String` deklariert; jetzt der bestehende Union-Typ `EmploymentStatus`. Im bestehenden INACTIVE-Listentest wurde `createTestPage<EmployeeDetailResponse>` explizit typisiert, damit das Literal nicht zu `string` verbreitert wird. Assertions blieben unverändert.
- Neue Datei `employee-edit.spec.ts`: 31 Testfälle mit echtem HttpClient/HttpTestingController. GET-Vertrag des Admin-Endpunkts, Detaildarstellung, null/INACTIVE, ID- und Rollenmatrix, Fehler und Erholung, schnelle ID-Wechsel, tatsächlicher HTTP-Abbruch, Ausblenden alter Daten, äquivalente IDs, Destroy, Logout, Berechtigungsverlust, ADMIN-Sitzungswechsel und verspätete Erfolgs-/Fehlerantworten.
- Routing-Testmock um `findDetailsById` ergänzt. Bestehende Router-Harness-Tests einschließlich Komponentenwiederverwendung und Linkklick bleiben erfolgreich.
- Gezielte Mutation: `switchMap` vorübergehend durch `mergeMap` ersetzt. EE08, EE10, EE13 und EE15 scheiterten an den fachlichen Abbruch-Assertions. Zusätzlich meldete das HTTP-Cleanup bei zwei fehlgeschlagenen Tests offene Folge-Requests. Originalcode anschließend wiederhergestellt; abschließende volle Regression erfolgreich.
- **Aktuell unabhängig geprüft: 292/292 Tests in 19 Dateien, beide TypeScript-Prüfungen erfolgreich, Produktionsbuild erfolgreich.** Baseline dieses Schritts: 261/261. Ein erster vollständiger Lauf scheiterte nach der Modellkorrektur am oben genannten Testdaten-Typ; nach gezielter Korrektur alles erfolgreich.
- **Nutzerfreigabe am 9. Dezember 2026:** Nach Implementierung, Prüfergebnissen, manueller Abnahmeanleitung und Auflistung der 31 neuen Testfälle hat der Nutzer den Ladefluss mit „Ok, Genehmigt“ abgenommen. Keine separaten Einzelprotokolle der Browserprüfungen vorhanden; keine zusätzlichen manuellen Ergebnisse ableiten. 07.6.1 fachlich freigegeben. Commit bestätigt: `8a16fa1 Load administrative employee details with route and session protection`.
- Bewusste Grenze: `getSessionVersion()` ist kein Signal. Reaktive Sitzungserkennung stützt sich auf die vorhandenen Benutzer-/Authentifizierungs-/Rollen-Signale; in den tatsächlichen Login-/Logout-Abläufen ändern diese sich. Version wird zusätzlich beim Anzeigen geprüft. Keine Änderung am globalen AuthService oder an der Speicherstrategie.

### 07.6.2 – Formular und Validierung implementiert und freigegeben

- Nach „Machen wir weiter bitte“ wurde Formular/Validierung als empfohlener separater Schritt gegenüber Formular+PUT angeboten. Antwort des Nutzers: „ok“; als Zustimmung zum empfohlenen kleinen Umfang interpretiert und ausdrücklich kommuniziert. Speichern folgt später.
- Baseline: sauberer Arbeitsbaum und 292/292 Tests unabhängig bestätigt. Backend-Quellcode (`SenegalPhoneNormalizer`, `EmployeeUpdateDto`) für Vorwahl und Feldregeln gelesen.
- Neue kleine Formularfunktion `employee-form.ts`: `createEmployeeForm(NonNullableFormBuilder)` mit denselben fünf String-Controls und unveränderten getrimmten Validatoren wie bisher in EmployeeCreate. Create verwendet jetzt diese Funktion; Submit-/Request-/Fehlerverhalten dort unverändert. Keine neue Abhängigkeit.
- EmployeeEdit verwendet ReactiveFormsModule und die gemeinsame Formularfunktion. Formular zunächst leer/deaktiviert. Lokaler Effekt beobachtet den abgesicherten Ladezustand: bei Erfolg vollständiges `reset` mit Detaildaten und `enable`, sonst `reset`/`disable`. Optionen `emitEvent: false` vermeiden künstliche valueChanges/statusChanges. Beim ID-/Sitzungs-/Berechtigungswechsel wird der Entwurf verworfen; kein Entwurf einer vorherigen Identität übernehmen.
- `null` bei E-Mail/Position wird zu `''`. Nur bei vollständigem Format `/^\+2217\d{8}$/` wird die Vorwahl über `slice(4)` entfernt. Bereits lokale Nummern bleiben bestehen. Unerwartete Formate bleiben unverändert sichtbar und werden durch die lokale Telefonvalidierung abgelehnt.
- Begründung: `setValue` verlangt vollständige Formstruktur, `patchValue` erlaubt Teilmengen; `reset` belegt hier alle fünf Werte und setzt zusätzlich touched/dirty zurück. Frisch geladene Daten starten pristine/untouched.
- Detailanzeige in ein vorbelegtes Formular überführt. Beschäftigungsstatus bleibt lesend außerhalb der Controls. Gemeinsame Feldkonfiguration im Template, Labels, Pflichtfeldhinweise, `aria-invalid`, `aria-describedby`, Fehler erst nach Berührung oder Submit, responsives Raster. Button „Eingaben prüfen“ ruft nur `markAllAsTouched()` auf. Expliziter Hinweis, dass Änderungen noch nicht gespeichert werden; kein PUT/PATCH/DELETE, keine Erfolgsmeldung über angebliches Speichern.
- Bestehende 31 Ladeflussfälle auf das neue Formular-DOM angepasst; Detailwerte weiterhin konkret geprüft. 23 zusätzliche Fälle (EF01–EF13 mit Parametrisierungen): deaktivierter Start, Vorbelegung, getrimmte Namensgrenzen, lokale/unerwartete Telefone, optionale Felder, DOM-input/blur/submit, ARIA-Fehler, kein Schreibrequest, Entwurfsreset bei ID-/Sitzungswechsel und Logout, Status außerhalb der Controls. EmployeeEdit insgesamt 54 Fälle.
- Fokussiert: 124/124 Tests (Edit/Create/Routing). Gezielt `slice(4)` zu `slice(3)` mutiert: EF01, EF09 und EE01 scheiterten, darunter die konkrete Erwartung des lokalen Telefonwerts. Originalcode wiederhergestellt.
- **Aktuell unabhängig geprüft: 315/315 Tests in 19 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich.** Kein erneuter Testlauf für reine Kontextaktualisierungen nötig.
- **Nutzerfreigabe am 9. Dezember 2026:** Der Nutzer hat den beschriebenen Formularschritt nach Implementierung, Prüfergebnissen und manueller Abnahmeanleitung mit „Genehmigt“ abgenommen. Keine separaten Einzelprotokolle der Browserprüfungen vorhanden. Commit bestätigt: `09d3866 Add prefilled employee edit form with shared validation`. Zum Zeitpunkt dieses Formularschritts noch kein Request-Body für PUT und kein Speichern; der folgende Abschnitt beschreibt die neue Umsetzung. Kein Unsaved-Changes-Guard. Die zuvor dokumentierten Grenzen des Sitzungssignals bleiben bestehen.

### 07.6.2 – PUT-Speicherung implementiert und freigegeben

- Nutzerauftrag: „weiter zum nächsten schritt“. Baseline unabhängig bestätigt: 315/315 Tests, sauberer Arbeitsbaum und bestätigter Formular-Commit. Backend-Controller, Update-DTO und Service gelesen: PUT ersetzt alle fünf Felder, Antwort enthält nur Basisdaten, eigene Telefonänderung erhöht die Backend-Session-Version.
- `onSubmit()` prüft geladene Details, aktuelle Routen-ID, Benutzerreferenz, Session-Version, ADMIN-Berechtigung, Formularzustand und laufenden/erfolgreichen Submit. Ungültiges Formular wird touched markiert, ohne PUT. `getRawValue()` vor dem Deaktivieren liefert die vollständigen Felder; alle Werte trimmen, optionale leere E-Mail/Position zu `null`.
- `EmployeeService.update(id, request)` sendet `PUT /api/employees/{id}`. Body ausschließlich firstName/lastName/phone/email/jobTitle; kein Status, keine ID/Kontodaten. Kein automatischer Retry.
- Separater Speicherzustand `idle | submitting | success(employee: EmployeeResponse) | error(message)` mit Referenz auf den zugehörigen Lade-Kontext. Eingaben und Submit während PUT deaktiviert, Abbrechen-Link im Formular verborgen. Lade- und Speicherzustand getrennt; Speicherfehler erhalten den Entwurf und aktivieren die Eingaben wieder.
- Fehlertexte für 400/401/403/404/409/0/sonstige Serverfehler. Bei Netzwerk-/unerwartetem Serverfehler wird auf unklaren Speicherstand hingewiesen und Prüfung der gespeicherten Daten vor erneutem Versuch empfohlen. 401-Abmeldung bleibt Aufgabe des bestehenden Interceptors (Komponententests isolieren diesen).
- Bei Erfolg Formular leeren und deaktiviert lassen, Erfolgspanel mit Servername und Link zur Mitarbeiterliste anzeigen. Keine automatische Navigation, kein weiterer PUT nach Erfolg, kein automatischer Detail-GET. Für erneute Bearbeitung über die Liste öffnen und Serverdetails neu laden. Basisantwort reicht für dieses Erfolgspanel; administrative Daten werden daraus nicht erfunden.
- Der bestehende Lade-/Formular-Effekt beendet eine laufende Speicher-Subscription bei Lade-Kontextwechsel und setzt den Speicherzustand zurück. `takeUntilDestroyed` sichert Destroy ab. Jede Erfolgs-/Fehlerantwort prüft zusätzlich den ursprünglichen Lade-Kontext, aktuelle ID und Sitzung, auch bevor Effekte nach einem Wechsel laufen. Subscription-Abbruch garantiert keinen Backend-Rollback.
- Selbstbearbeitung: Hinweis vor dem Speichern, dass eine eigene Telefonnummeränderung zur Abmeldung führt. Nach bestätigtem erfolgreichen PUT mit tatsächlich anderer eigener Nummer `authService.logout()`; Root-App übernimmt Login-Navigation. Unveränderte Nummern (auch bereits lokale Backend-Darstellung), Änderungen anderer Mitarbeiter und fehlgeschlagene/stale Antworten melden den aktuellen Nutzer nicht ab. Die verknüpften Sitzungen anderer Mitarbeiter werden serverseitig ungültig.
- 32 neue Fälle EU01–EU19 mit Parametrisierungen; bestehende Formularfälle vom früheren Validieren-ohne-Speichern-Schritt an den tatsächlichen Submit angepasst. Edit insgesamt 86 Tests: exakter PUT-Vertrag inkl. null, Sperren/Mehrfachsubmit/Erfolg, Fehler und expliziter Retry, Rollen/anonym/ungeladen/ungültige ID, ID-/Session-/Berechtigungswechsel, Destroy, verspätete Responses vor Effekten, eigene/fremde Telefonänderung, Erfolg gefolgt von neuem Mitarbeiter.
- Gezielte Mutation: `email: value.email.trim()` statt `... || null`; beide EU02-Fälle scheiterten an der konkreten Body-Assertion. Original wiederhergestellt; volle Regression anschließend erfolgreich.
- **Aktuell unabhängig geprüft: 347/347 Tests in 19 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich.** Reine Kontextänderungen erfordern keinen neuen Testlauf.
- **Nutzerfreigabe am 9. Dezember 2026:** Der Nutzer hat den PUT-Schritt nach Implementierung, Prüfergebnissen und manueller Abnahmeanleitung mit „genehmigt“ abgenommen. Keine separaten Einzelprotokolle der Browserprüfungen vorhanden; insbesondere keine unabhängig beobachtete manuelle Prüfung der eigenen Telefonänderung behaupten. 07.6.2 fachlich freigegeben. Commit bestätigt: `6402f38 Save employee changes with session protection and error handling`.
- Bestehende Grenzen: Kein PATCH/DELETE. Kein Unsaved-Changes-Guard und keine globale Navigationssperre während PUT: Breadcrumb/Sidebar können weiterhin navigieren. Keine optimistische Nebenläufigkeitskontrolle gegen parallele Bearbeiter. Kein automatischer Refresh von `/me` nach einer reinen eigenen Namensänderung; bestehende Sitzungsanzeige kann bis zur erneuten Anmeldung den alten Namen zeigen.

### 07.6.3 – Beschäftigungsstatus implementiert und freigegeben

- Nutzerauftrag: „nächster Schritt bitte“. Sauberer Arbeitsbaum und PUT-Commit bestätigt. Baseline unabhängig ausgeführt: 347/347 Tests. Backend `updateAccountStatus` und Status-DTO geprüft: Beschäftigungsstatus getrennt vom Kontostatus; bei tatsächlicher Änderung Session-Version des verknüpften Kontos erhöhen. PATCH-Antwort enthält ausschließlich Employee-Basisdaten.
- Eigene Statusaktion in EmployeeEdit, weiterhin nur ADMIN über bestehende Autorisierungsarchitektur. `requestStatusChange()` schlägt den Gegenstatus vor; inline Bestätigung mit Namen/Zielstatus, getrenntem Bestätigen-/Zurück-Button. Kein PATCH beim bloßen Öffnen oder Abbrechen.
- Statuszustand `idle | confirming(target) | submitting(target) | error(message)` mit demselben abgesicherten Lade-Kontext wie PUT. Ungeladen, ungültige ID, falsche Rolle/alte Sitzung, laufender/erfolgreicher PUT, laufende Statusaktion und dirty Formular verhindern die Aktion. Bei dirty Formular Hinweis zum Speichern oder erneuten Öffnen. Bestätigung deaktiviert Formularinputs und PUT; Zurück aktiviert sie wieder ohne Änderungen zu verlieren.
- `confirmStatusChange()` sendet ausschließlich `PATCH /api/employees/{id}/status` mit `{ employmentStatus: 'ACTIVE' | 'INACTIVE' }`. Keine Profil-/Kontofelder im Body. Keine optimistische Statusübernahme, keine automatischen Schreib-Retries.
- Nach erfolgreichem PATCH eines anderen Mitarbeiters löst ein lokales Subject einen erneuten Admin-Detail-GET aus. Der vorhandene Ladefluss hat dafür einen inneren `switchMap`; der äußere `switchMap` beendet diesen gesamten Nachladefluss bei ID-/Sitzungswechsel. Während des Nachladens alte Daten/Formular ausblenden. Neuer Status ausschließlich aus der GET-Antwort.
- Fehler bei bestätigt erfolgreichem PATCH und gescheitertem GET ausdrücklich getrennt melden: Status wurde gespeichert, Details konnten nicht neu geladen werden; Mitarbeiter erneut öffnen. Bei PATCH-Fehlern 400/401/403/404/409 verständliche Meldungen, 0/sonstige Fehler mit unklarem Speicherstand und Hinweis auf Prüfung vor Wiederholung. Profilinputs werden bei PATCH-Fehlern wieder freigegeben.
- Eigenen Status ändern: Bestätigung weist auf Abmeldung und fehlende Anmeldemöglichkeit bei INACTIVE hin. Nach bestätigtem erfolgreichen PATCH lokale Sitzung beenden; kein weiterer GET mit dem dadurch veralteten JWT. Root-App navigiert zum Login. Selbst-Deaktivierung kann einen weiteren berechtigten ADMIN zur Reaktivierung erfordern; manuelle Standardabnahme deshalb mit anderem synthetischem Mitarbeiter durchführen.
- Lifecycle: Status-Subscription per `takeUntilDestroyed`; bestehender Lade-/Formulareffekt beendet sie bei Kontextwechsel und setzt Statuszustand zurück. Erfolgs-/Fehlercallback prüft aktuellen Edit-Kontext, ID und Sitzung zusätzlich vor Anzeige, Nachladen oder Logout. Abbruch bedeutet keinen garantierten Backend-Rollback. Globale Navigationssperre bleibt außerhalb dieses Schritts.
- 32 neue Fälle ET01–ET20 mit Parametrisierungen; EmployeeEdit insgesamt 118 Tests. Bestätigen/Abbrechen, beide Statusrichtungen, exakter PATCH-Body, GET-Reihenfolge/Serverstatus statt Annahme, Mehrfachsubmit/PUT-Sperre, dirty-Entwurf, Fehler und fehlender automatischer Retry, Refresh-Fehler, Rollen/anonym/ungeladen, Route/Session/Berechtigung/Destroy, alte Antworten vor Effekten, Selbständerung und abgebrochenes Nachladen.
- Mutation: Zielstatus vorübergehend hart auf ACTIVE gesetzt. ET02 scheiterte konkret am erwarteten INACTIVE-Request-Body. Originalcode wiederhergestellt; danach vollständige Regression.
- **Aktuell unabhängig geprüft: 379/379 Tests in 19 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich.** Reine Kontextänderungen erfordern keinen neuen Testlauf.
- **Nutzerfreigabe am 9. Dezember 2026:** Der Nutzer hat 07.6.3 nach Implementierung, Prüfergebnissen und manueller Abnahmeanleitung mit „genehmigt“ abgenommen. Keine separaten Einzelprotokolle der Browserprüfungen vorhanden; insbesondere keine manuelle Selbst-Deaktivierung als unabhängig geprüft behaupten. Commit bestätigt: `5eacfcb Add confirmed employee status changes with session protection`.
- Bestehende Grenzen: Kein DELETE/Archivieren. Kein Unsaved-Changes-Guard, keine globale Navigationssperre/Versionskonfliktprüfung und keine Runtime-DTO-Validierung. Kontostatus wird weder angezeigt noch verändert; Reaktivierung des Beschäftigungsstatus hebt eine Kontosperre nicht auf.

### 07.6.4 – implementiert und abgenommen: Archivierung und Backend-ADMIN-Schutz

- Expliziter Nutzerauftrag: Anforderung auch im Backend umsetzen und danach die komplette Archivierungsaktion implementieren. Umsetzung beider Teile ohne weitere Zwischenfreigabe autorisiert. Vorheriger Stand: Frontend 379/379 Tests erfolgreich; Backend-Baseline erfolgreich. Quellcode und Status beider Repositories vor Änderungen geprüft. Bestehende Kontextänderungen erhalten.
- Backend: `AdminAccessGuard`, neue Singleton-Sperre und Flyway V19. Selbstarchivierung immer HTTP 403 (Mitarbeiter- und allgemeine Mitarbeiter-/Kontoarchivierung). Letzten anmeldungsfähigen ADMIN schützen: Beschäftigungsstatus, Kontostatus und Mitarbeiter-/Kontoarchivierung verwenden denselben transaktionsgebundenen Datenbanklock vor Besitzer-/Kontosperren; falls kein anderer verfügbarer ADMIN bleibt, HTTP 409 mit `At least one enabled administrator must remain`. Prüfung anhand der tatsächlichen AccountPrincipal-Anmeldebedingungen, frische Entitäten nach Lock-Erwerb. Vorhandene Rollen können aktuell nicht über einen Endpunkt geändert werden; zukünftige ADMIN-Demotion muss diesen Schutz ebenfalls nutzen. Direkte SQL-Eingriffe außerhalb der Anwendung sind nicht abgedeckt.
- Backend-Archivierung bleibt Soft Archive mit vorhandenen Auftrags-/Konto-/JWT-Regeln. Kundenarchivierung verwendet für den verknüpften Kontozugriff ebenfalls den Guard. Historische Migrationen bleiben unverändert. V19 bereits auf der PostgreSQL-Testdatenbank angewendet; normale lokale Anwendung muss vor Browserabnahme neu gestartet werden, damit Flyway dort V19 anwendet.
- Frontend: eigener kontextgebundener Archivzustand idle/confirming/submitting/success/error. Archivierungsabschnitt mit Folgenhinweis und Bestätigung von Name/ID. „Zurück“ ohne Request; erst Bestätigung sendet `EmployeeService.archive(id)` = DELETE `/api/employees/{id}` ohne Body.
- Selbstarchivierung per `CurrentUser.employeeId` prüfen, ausdrücklich nicht per accountId. Eigenes Profil zeigt Hinweis statt Archivierungsbutton. Bei unbekannter eigener Mitarbeiter-ID ebenfalls keine Aktion. Unmittelbare Methodenchecks zusätzlich zur UI und zur Backend-Autorisierung.
- Dirty Formular, laufender/erfolgreicher PUT, Statusbestätigung/-PATCH und laufende/erfolgreiche Archivierung sperren die Archivierung. Während Archivbestätigung/-DELETE Formular, PUT und Statusaktion gesperrt. Bei Abbruch/Fehler Formular wieder aktivieren und Werte erhalten. Nach bestätigtem `data: 'OK'` Erfolgspanel, Formular leeren/deaktiviert lassen, weitere Schreibaktionen verhindern; kein Detail-GET auf archivierten Mitarbeiter.
- Erfolgspanel verlinkt `/employees`; Liste wird über den vorhandenen Komponenten-Ladefluss frisch geladen. Keine optimistische Entfernung und keine automatische Navigation. Router-Harness-Test prüft echten Linkklick zurück zur frisch geladenen Liste.
- Fehlertexte 400/401/403/404/409/0/sonstige Serverfehler. 409 unterscheidet bekannte letzte-ADMIN-Meldung von offenen/laufenden Aufträgen. Status-PATCH zeigt bei letzter-ADMIN-Ablehnung ebenfalls eine eigene verständliche Meldung; keine Abmeldung nach abgelehnter Selbstdeaktivierung. Unklarer Speicherstand oder unerwarteter 200-Payload: keine Erfolgsmeldung, Liste vor erneutem Versuch prüfen. Kein automatischer DELETE-Retry.
- Route/Session/Berechtigung/Destroy beenden die Subscription. Callback und Anzeige prüfen zusätzlich den ursprünglichen Edit-Kontext; alte Erfolgs-/Fehlerantworten beeinflussen keine neue Bearbeitung/Sitzung. Abbruch ist keine Backend-Rollback-Garantie. Globale Sidebar-/Breadcrumb-Navigation bleibt möglich; kein neuer Unsaved-Changes-Guard.
- Neue Tests: 34 Archiv-/ADMIN-Fehlerfälle EA01–EA21 mit Parametrisierungen, plus RT32 für Archivierungserfolg und Listen-Neuladen. Edit insgesamt 152 Tests. Backend 17 Integrationsfälle und 2 echte PostgreSQL-Nebenläufigkeitsfälle. Ein bestehender Backend-Wiederherstellungstest archivierte vorher selbst und wurde auf einen anderen ADMIN-Akteur umgestellt; ursprüngliche fachliche Assertions erhalten.
- Mutation Frontend: Mitarbeiter-ID irrtümlich mit Konto-ID verglichen. EU14, ET17, EA03 und EA04 scheiterten; Original wiederhergestellt. Mutation Backend: Mindestanzahlprüfung ausgeschaltet; Test erkannte HTTP 200 statt 409. Danach Original wiederhergestellt und vollständige Prüfungen ausgeführt.
- **Abschlussprüfung Frontend: 414/414 Tests in 19 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Backend: sauberer Maven-Build (`clean test`, offline), 267/267 Tests in 28 Klassen, keine Fehler/Failures/Skipped, BUILD SUCCESS.** PostgreSQL-Migration und Sperrtests eingeschlossen. Alte generierte Berichte/Klassen wurden vor der finalen Backend-Zählung entfernt. Backend-Kontext ebenfalls gepflegt: ../../jobflow-management-api/jobflow/context.md.
- **Manuelle Abnahme erfolgreich abgeschlossen und freigegeben:** Nach „Manuelle abnahme läuft perfekt“ bestätigte der Nutzer die ausdrückliche Nachfrage nach vollständigem und erfolgreichem Abschluss mit „ok“. Gilt für 07.6.4 einschließlich Backend-ADMIN-Schutz. Keine separaten Einzelprotokolle, unabhängig beobachteten Browserprüfungen oder Produktionsfreigabe für diesen historischen Schritt ableiten. Implementierungs-Commits bestätigt: Backend `be1ca14`, Frontend `4a7e80e`. Wiederherstellungsoberfläche und endgültiges Löschen gehören nicht zu 07.6.4. Frühere bekannte Grenzen wie fehlende Runtime-DTO-Validierung, globaler Navigationsschutz und optimistische Versionskonflikte bleiben bestehen.

### 07.6.5 – Integration & Security: geprüft und am 10. Dezember 2026 abgenommen

- Nutzerauftrag: Integration und Security durchführen. Zu Beginn beide Arbeitsbäume sauber. 07.6.4-Commits bestätigt: Backend `be1ca14`, Frontend `4a7e80e`. Baseline Frontend 414/414; Backend-Baseline erfolgreich.
- Vorhandene Tests und Sicherheitsgrenzen abgeglichen. Konkrete Lücke: Routingtests mockten bislang den EmployeeService, viele Komponententests den AuthService. Neue `src/app/employee-workflow.integration.spec.ts` integriert echte App, Router, AuthService, Interceptor und EmployeeService; nur HTTP-Transport wird durch HttpTestingController simuliert.
- 15 neue Frontend-Fälle IW01–IW08 mit Parametrisierungen: Login über echtes Formular bis /me, Anlegen/Listendarstellung/PUT/erneutes Laden/Statuswechsel/Archivierung, Authorization-Header aller Requests, Basisdaten und Routenrechte für MANAGER/EMPLOYEE, anonyme Routen, PUT/PATCH/DELETE je 401 und 403, Selbst-Telefonwechsel, letzter-ADMIN-409 und Selbstarchivierungs-UI, Logout mit laufendem PUT und folgende EMPLOYEE-Sitzung.
- 7 neue PostgreSQL-Backendfälle in EmployeeWorkflowSecurityIntegrationTest: tatsächlicher Passwort-Login, signierte JWTs und Filterkette, vollständiger Mitarbeiter-Lebenszyklus, Rollenmatrix für gültige direkte Requests, keine Nebenwirkungen bei Ablehnung, anonyme Requests und echter letzter-ADMIN-Zugang nach 409/403. CUSTOMER-Matrix nutzt einen signierten Token; echter Kunden-Rechnungslogin bleibt durch bestehende Tests abgedeckt.
- Token-Widerruf nach Telefon-, Beschäftigungsstatus- und Archivierungsänderungen geprüft. Reaktivierung macht alte JWTs nicht gültig. Archivierte Mitarbeiter bleiben in der Datenbank und verschwinden aus normalen Details, Listen und Suche. Wiederholtes DELETE erzeugt keine weitere Session-Version-Erhöhung.
- Mutationsexperiment: Interceptor 401 zu 403 vertauscht; alle sechs neuen IW04/IW05-Fälle scheiterten fachlich an falschem Logout-/Sitzungsverhalten. Original wiederhergestellt. Keine dauerhafte Produktionscodeänderung erforderlich für die geprüften Szenarien.
- **Abschlussläufe: Frontend 429/429 Tests in 20 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Backend 274/274 Tests in 29 Klassen, 0 Fehler/Failures/Skipped, BUILD SUCCESS.** Backend-Bericht target/integration-security-final.log. Testanzahlen sind keine Coverage-Angabe.

#### Prüfmatrix 07.6.5

| Bereich | Erwartetes Ergebnis | Nachweis / aktuelles Ergebnis |
|---|---|---|
| Login und /me | Vollständig authentifiziert erst nach Identitätsabfrage; JWT nur an API | IW01, bestehende ST/Auth-Tests; erfolgreich |
| ADMIN-Lebenszyklus | Anlegen → Liste → Edit → PUT → Status → Archivierung → frische Liste | IW01 plus Backend-Lebenszyklus mit PostgreSQL; erfolgreich |
| MANAGER / EMPLOYEE | Basisdaten lesbar, keine administrativen Details/Schreibrechte | IW02, bestehende Routing-/Listentests, neue Backend-Rollenmatrix; erfolgreich |
| CUSTOMER / ACCOUNTING / anonym | Keine Mitarbeiterverwaltung bzw. keine geschützten administrativen Zugriffe | Bestehende Routen plus neue direkte Backend-Matrix, IW03; erfolgreich |
| HTTP 401 bei PUT/PATCH/DELETE | Sitzung löschen, Edit verlassen, Login anzeigen | IW04 mit echtem Interceptor/Root-App; alle drei erfolgreich |
| HTTP 403 bei PUT/PATCH/DELETE | Sitzung erhalten und Fehler zeigen | IW05; alle drei erfolgreich |
| Alter JWT | Nach Telefon-/Status-/Archivierungsänderung ungültig; keine Wiederbelebung durch Reaktivierung | Neuer Backend-Lebenszyklus, bestehende JWT-Tests; erfolgreich |
| Logout und Identitätswechsel | Laufende Requests abbrechen, keine alten Details/Entwürfe/Antworten in neuer Bearbeitung | IW08 plus bestehende EE/EU/ET/EA/ST-Sitzungstests; erfolgreich innerhalb dieser Szenarien |
| Selbstarchivierung / letzter ADMIN | 403 bzw. 409, abgelehnte Änderung lässt Zugang intakt | IW07, neuer tatsächlicher ADMIN-Login, bestehende Guard-/PostgreSQL-Sperrtests; erfolgreich |
| Offene/laufende Aufträge | Archivierung 409 ohne Nebenwirkungen | Bestehende CustomerLifecycleIntegrationTest-Fälle OPEN/IN_PROGRESS; erfolgreich im Gesamtlauf |
| Fehler / unklarer Speicherstand | Keine automatische Schreibwiederholung; Entwurf erhalten, Serverstand prüfen | Bestehende EC/EE/EU/ET/EA-Fälle für 0/400/404/409/500; erfolgreich |
| Tatsächlicher Browser + laufendes Backend | Reale Bedienung vom Anlegen bis Archivieren und Logout bestätigen | B01–B11 unten mit lokal laufender Anwendung erfolgreich; andere Rollen/Fehlerszenarien separat automatisiert |

#### Live-Browser und Abschlussgrenzen

- Nutzer startete die Anwendung auf Port 4200, meldete sich im In-App-Browser selbst an und gab mit „du kannst die kontrolle übernehmen“ zurück. Keine Zugangsdaten angefordert, aus Konfiguration ausgelesen oder im Chat erfasst. Nachfolgende Schritte wurden durch die sichtbare echte UI beobachtet; kein injizierter HTTP-Mock in diesem Browserlauf.

| Browserfall | Aktion und beobachtetes Ergebnis |
|---|---|
| B01 Sitzung / Navigation | Angemeldete ADMIN-Sitzung auf Dashboard, Wechsel über Mitarbeiter-Link; administrative Liste mit 5 Mitarbeitern geladen. |
| B02 Create-Validierung | Leeres Anlageformular abgesendet: Pflichtfeldfehler sichtbar, Seite bleibt im Formular. Kein Mitarbeiter angelegt. |
| B03 Anlegen / Liste | Ausschließlich synthetisch: „Integration SecurityTest“ mit Testtelefon und Berufsbezeichnung angelegt. Erfolg mit ID 7 und Hinweis „kein Benutzerkonto“. Zurück zur Liste: 6 Mitarbeiter, Datensatz und Bearbeiten-Link sichtbar. |
| B04 Edit / Vorbelegung | Bearbeiten-Link für ID 7 öffnet dynamische Route; Name, leere optionale E-Mail und Berufsbezeichnung korrekt vorbelegt. |
| B05 Ungültiger Entwurf / Sperren | Vorname auf Leerzeichen gesetzt und Speichern geklickt: Feldfehler sichtbar; Status- und Archivierungsbuttons nachweislich deaktiviert. |
| B06 PUT / erneutes Laden | Vorname korrigiert, Berufsbezeichnung mit Rand-Leerzeichen auf „Browser checked 07.6.5“ geändert und gespeichert. Erfolgspanel, Liste und erneut geöffnetes Edit zeigen den getrimmten gespeicherten Wert. |
| B07 Status abbrechen | „Auf Inaktiv setzen“ öffnet Bestätigung mit Name/Zielstatus; Profilinputs, PUT und Archivierung gesperrt. „Zurück“ schließt Bestätigung, Status bleibt Aktiv und Eingaben wieder verfügbar. |
| B08 Status bestätigen | Erneut bestätigt: nach Nachladen Inaktiv sichtbar. Danach „Auf Aktiv setzen“ bestätigt: Aktiv sichtbar. ADMIN-Sitzung bleibt bestehen. |
| B09 Archiv abbrechen | Bestätigung zeigt synthetischen Namen und ID; übrige Schreibaktionen gesperrt. „Zurück“ erhält Profil und Status unverändert. |
| B10 Archiv bestätigen / Liste | Erneut geöffnet und bestätigt: Erfolg „Mitarbeiter erfolgreich archiviert“. Über Link zur Liste: wieder 5 Mitarbeiter; Bearbeiten-Link des synthetischen Mitarbeiters nicht mehr vorhanden. |
| B11 Selbstschutz / Logout / anonym | Eigenes ADMIN-Profil ausschließlich gelesen: Hinweis gegen Selbstarchivierung, kein Archivierungsbutton. Abmelden führt zur Loginseite ohne geschützte Ansicht; danach direkter Aufruf der bekannten Edit-URL führt wieder zum Login. |

- Testdatenabschluss: Nur der eigens angelegte synthetische Mitarbeiter ID 7 wurde verändert und zum Schluss soft-archiviert. Sein Datensatz bleibt bewusst im Archiv; kein Konto für ihn angelegt, keine echten/bestehenden Mitarbeiterprofile verändert. Browser zum Ende abgemeldet. Keine physische Datenbereinigung durchgeführt.
- Live nicht wiederholt: MANAGER-/EMPLOYEE-Anmeldung, JWT-Manipulation, Selbstdeaktivierung des ADMIN, parallele Änderungen und Netzausfall. Dafür gelten die dokumentierten erfolgreichen automatisierten Prüfungen, nicht erfundene Browserergebnisse.
- Liste zeigt weiterhin nur erste Seite 0/20. Bei vollem Testbestand kann ein neuer Mitarbeiter dort fehlen; Pagination/Suche folgt 07.7. Für die Browserabnahme einen passenden synthetischen Datensatz auf der ersten Seite verwenden oder diese Grenze ausdrücklich protokollieren. Backend-Lebenszyklustest berücksichtigt echte serverseitige Pagination.
- Automatisierte Angular-HTTP-Tests und MockMvc/PostgreSQL prüfen zwei Integrationsgrenzen. Der zusätzliche Live-ADMIN-/Anonym-Lauf B01–B11 bestätigt den tatsächlichen Browserablauf mit laufendem Backend. Die bisherige Nutzerabnahme 07.6.4 bleibt getrennte historische Evidenz. Keine unabhängig beobachtete Migration der normalen Datenbank oder Produktionsfreigabe ableiten.
- Weitere bekannte Grenzen bleiben bestehen: keine Runtime-DTO-Validierung, kein globaler Unsaved-Changes-/Navigationsschutz, kein optimistischer Schutz gegen parallele Profilbearbeitung. Kein genereller Penetrationstest oder Nachweis allgemeiner Fehlerfreiheit.
- **Nutzerfreigabe am 10. Dezember 2026:** „ok wir können 07.6.5 abschließen“. Damit sind automatisierte Prüfungen und dokumentierter Live-Browserumfang abgenommen. Commits dieses Prüfschritts noch ausstehend. Keine neuen Fehler in den geprüften Szenarien festgestellt; kein allgemeiner Sicherheitsnachweis darüber hinaus. Seit den erfolgreichen Regressionen nur Browseraktionen und Dokumentation, keine weiteren Codeänderungen; keine erneute Regression erforderlich.
- Rückfrage zu 7 gespeicherten und 5 sichtbaren Mitarbeitern durch Soft Archive erklärt und vom Nutzer bestätigt. Kein Anzeige-Fix erforderlich: `archived_at IS NULL` entscheidet die normale Sichtbarkeit; INACTIVE allein blendet einen nicht archivierten Mitarbeiter nicht aus.

Die restlichen Abschnitte bewahren den bisherigen Projektkontext. Angaben zum alten Teststand oder zu damals noch fehlendem lokalen Quellcode sind historische Übergabeinformationen; für den aktuellen Fortschritt gelten die obigen Einträge.

## 1. Auftrag und aktueller Stand

JobFlow ist eine Verwaltungsanwendung für einen Dienstleistungsbetrieb im Senegal. Backend: Java 21, Spring Boot 3.5.14, PostgreSQL, Maven Wrapper, Flyway V1–V18. Frontend: Angular Standalone, TypeScript, SCSS, Signals, RxJS, Reactive Forms, Vitest. Ziel ist eine responsive Mitarbeiteranwendung, später auch ein zentraler Kiosk-Arbeitsplatz.

Der Nutzer lernt Angular durch die tatsächliche Implementierung. Nicht einfach ungefragt das gesamte Projekt umschreiben: Architektur, Datenfluss, Verantwortlichkeiten, Code und Tests erklären. Pro Lektion ungefähr 20 % Theorie, 60 % Praxis, 20 % Analyse. Kleine nachvollziehbare Änderungen, vollständige relevante Dateien oder präzise Diffs, Testmatrix, Mutationsexperimente, manuelle Abnahme, Definition of Done und Git-Commit. Keine Secrets oder echten personenbezogenen Testdaten ausgeben.

**Aktueller Stand: 08.5 Integration geprüft und vom Nutzer abgenommen; Kapitel 08 im vereinbarten Umfang abgeschlossen.** Frontend 712/712 Tests, beide TypeScript-Prüfungen und Build erfolgreich. 08.4 bleibt abgenommen. 08.3 bleibt abgenommen. 08.2 bleibt abgenommen. 08.1 bleibt abgenommen. Kundenliste bleibt erhalten/zurückgestellt; aktueller Backend-Prüfstand oben. Kapitel 07.7 bleibt abgeschlossen. Aktueller Backend-Prüfstand und Vertrag siehe oben; keine neue Migration.

### Verbindliche Arbeitsweise für Codex

- Zuerst tatsächliches Repository, git status, package.json, angular.json, tsconfig, aktuelle Dateien und Tests lesen. Dieser Kontext ist eine Übergabe, kein Ersatz für den Quellcode. Die letzten hochgeladenen Archive sind älter als 07.5. Lokale Implementierung hat Vorrang; Abweichungen transparent melden.
- Keine bestehenden Nutzeränderungen überschreiben, keine veröffentlichten Flyway-Migrationen ändern, keine unnötigen Abhängigkeiten oder Frameworkwechsel. Keine destruktiven Datenbankaktionen.
- Vor Änderungen Baseline prüfen; danach fokussierte Tests, vollständige Regression, beide TypeScript-Prüfungen und Build. Testanzahl nicht mit Coverage verwechseln.
- Bei Fehlern Ursache ermitteln statt Assertions abzuschwächen. Mutationen einzeln durchführen und Originalcode wiederherstellen. Keine automatischen Commits ohne Abstimmung.
- Bestehende Architektur und Namenskonventionen beibehalten. Insbesondere `auth.service.ts` (nicht `auth.ts`).

## 2. Entwicklungsumgebung

Windows PowerShell, Angular CLI, Node beim Nutzer zuletzt v26.13.1, npm 12.2.3. Älterer Frontend-Archivstand: Angular/CLI/build 22.3.0, RxJS 7.8.2, TypeScript ~6.0.2, Vitest 5.1.2, jsdom 31.0.1; tatsächliche Versionen aus package-lock.json prüfen. Testbuilder @angular/build:unit-test. Backend lokal Port 8080, Angular 4200. Relative API-URLs; `proxy.conf.json`: `{ "/api/**": { "target": "http://localhost:8080", "secure": false } }`.

```powershell
ng serve --proxy-config proxy.conf.json
ng test --include="**/employee-create.spec.ts" --watch=false
ng test --watch=false
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.spec.json
ng build
# Backend
.\mvnw.cmd test
```

## 3. Frontend-Struktur (vereinbarter Stand)

```text
src/app/
  app.ts / app.html / app.scss / app.spec.ts
  app.config.ts
  app.routes.ts / app.routes.spec.ts
  app-session.spec.ts / app-security.spec.ts
  core/auth/
    auth.service.ts / auth.spec.ts (aktuellen Testdateinamen prüfen)
    auth.models.ts
    auth-interceptor.ts / auth-interceptor.spec.ts
    auth-guard.ts / guest-guard.ts / role-guard.ts (+ Tests)
    access-policy.ts (+ Tests)
    testing/auth.fixtures.ts
  shared/models/
    api-response.ts
    page-response.ts
  features/employees/
    employees.routes.ts
    models/employee.models.ts
    services/employee.service.ts / employee.service.spec.ts
    testing/employee.fixtures.ts
    pages/employee-list/ (ts, html, scss, spec.ts)
    pages/employee-create/ (ts, html, scss, spec.ts)
  features/accounts/ (lazy routes, AccountList placeholder)
  [Login, ApplicationLayout, Dashboard: tatsächliche Pfade im Repository prüfen]
```

Standalone Components, `inject()`, `ChangeDetectionStrategy.OnPush` bei neuen Fachkomponenten, `@if`/`@for`, Signals für UI-Zustand, RxJS für HTTP. Keine NgRx-Einführung, kein globaler Employee-Cache. `app.config.ts`: provideRouter(routes), provideHttpClient(withInterceptors([authInterceptor])), provideBrowserGlobalErrorListeners().

## 4. Authentifizierung und Autorisierung (07.1)

```ts
export interface LoginRequest { loginPhone: string; password: string; }
export interface LoginResponse { token: string; }
export type AccountType = 'EMPLOYEE' | 'CUSTOMER';
export type UserRole = 'ADMIN' | 'MANAGER' | 'ACCOUNTING' | 'EMPLOYEE' | 'CUSTOMER';
export interface CurrentUser {
  accountId: number; employeeId: number | null; customerId: number | null;
  accountType: AccountType; firstName: string; lastName: string;
  role: UserRole; permissions: string[];
}
```

Login: POST `/api/auth/login` mit lokaler Telefonnummer (9 Ziffern, beginnt mit 7) und Passwort, Antwort data.token. Anschließend GET `/api/auth/me` mit JWT; erst nach erfolgreicher Identitätsabfrage vollständig authentifiziert. `CurrentUser` nullable IDs werden explizit serialisiert. JWT enthält keine Rolle; Rolle aus /me, nicht aus Token ableiten. JWT nur im Arbeitsspeicher, kein localStorage/sessionStorage; Browser-Reload bedeutet Logout. Keine automatische Wiederanmeldung oder Token-Refresh.

AuthService providedIn root: private Signals tokenState, currentUserState, authenticatingState; readonly token, currentUser, isAuthenticating; computed isAuthenticated, role, permissions. `isAuthenticated = computed(() => this.tokenState() !== null && this.currentUserState() !== null)`. **Wichtig:** ältere separat hochgeladene auth.service.ts enthält eine absichtliche JWT-only-Testmutation; diese NICHT übernehmen. Login via defer, Schutz vor parallelem Login und Login bei bestehender Sitzung, sessionVersion erhöhen, POST → tap token → switchMap GET me → map data → tap user; catchError löscht aktuelle Sitzung, takeUntil(loginCancelled$), finalize nur für aktuelle Version. logout erhöht Version, löscht Token/User, setzt authenticating false und emittiert loginCancelled$. `getSessionVersion(): number` liefert lokale Sitzungsnummer (nicht Backend-Claim).

Interceptor: nur relative `/api/` Requests mit Token, außer `/api/auth/login` und `/api/auth/customers/login`. Authorization Bearer ergänzen. Token und Session-Version bei Request erfassen. HTTP 401 führt nur bei gleicher aktueller Sitzung und nicht während GET /me der Login-Initialisierung zum Logout. Fehler unverändert weiterreichen. 403 ist kein Logout. Alte 401 dürfen neue Sitzung auch bei identischem JWT nicht beenden.

```ts
export const ACCESS_POLICY = {
  employees: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  accounts: ['ADMIN'],
  employeeManagement: ['ADMIN']
} as const satisfies Record<string, readonly UserRole[]>;
export function hasAllowedRole(role: UserRole | null, allowedRoles: readonly UserRole[]): boolean {
  return role !== null && allowedRoles.includes(role);
}
```

Routing: `/login` guestGuard; ApplicationLayout unter path '' mit authGuard und canActivateChild authGuard; default redirect dashboard; dashboard lazy; employees lazy routes mit roleGuard/data.roles employees; accounts analog accounts; wildcard redirect ''. roleGuard: nicht authentifiziert → /login; fehlende/leere Rollenliste oder unzulässige Rolle → /dashboard; sonst true. Dashboard ist allgemeiner authentifizierter Platzhalter. Layout zeigt Name, Rolle, Logout und rollenabhängige Links. Root App effect navigiert bei Logout zum Login. Backend bleibt tatsächliche Sicherheitsgrenze. Frontend-Rollenchecks sind UX und Defense-in-depth, keine Autorisierungsgarantie.

Login Reactive Form: loginPhone required/pattern /^7\d{8}$/, password required/minLength(8); loading guard, Erfolg begrüßt Nutzer und navigiert dashboard replaceUrl, Fehler 400/401/403/429/0/default, finalize loading false, abgebrochene Anmeldung behandeln. Passwort nach Erfolg zurücksetzen.

## 5. Employee API und Modelle (07.2)

```ts
export interface ApiResponse<T> { data: T; }
export interface PageResponse<T> {
  content: T[]; number: number; size: number; totalElements: number;
  totalPages: number; numberOfElements: number; first: boolean; last: boolean; empty: boolean;
}
export type EmploymentStatus = 'ACTIVE' | 'INACTIVE';
export interface EmployeeResponse { id: number; firstName: string; lastName: string; phone: string; }
export interface EmployeeDetailResponse extends EmployeeResponse {
  email: string | null; jobTitle: string | null; employmentStatus: EmploymentStatus;
}
export interface EmployeeCreateRequest {
  firstName: string; lastName: string; phone: string; email: string | null; jobTitle: string | null;
}
export interface EmployeeUpdateRequest {
  firstName: string; lastName: string; phone: string; email: string | null; jobTitle: string | null;
}
export interface EmploymentStatusUpdateRequest { employmentStatus: EmploymentStatus; }
```

ApiResponse bewusst minimal; Backend liefert zusätzlich status, message, timestamp, bei Fehlern ggf. errors (Feld→Meldung), data kann bei Fehler fehlen. Spring Page enthält zusätzlich pageable und sort, Frontend ignoriert diese bewusst. Reale Postman-Antworten bestätigten alle neun Page-Felder sowie explizit email:null und jobTitle:null (Detail ID 4, ACTIVE). INACTIVE ist definierter Enum-Wert, nicht aus dieser Antwort beobachtet. TypeScript-Interfaces validieren JSON nicht zur Laufzeit. IDs als number setzen sichere JS-Integer voraus.

| ID | Methode / Pfad | Service-Methode | data-Typ | Rolle |
|---|---|---|---|---|
| EMP-API-01 | POST /api/employees | create(request) | EmployeeResponse | ADMIN |
| 02 | GET /api/employees?page=0&size=20 | findAll(page=0,size=20) | PageResponse<EmployeeResponse> | ADMIN/MANAGER/EMPLOYEE |
| 03 | GET /api/employees/{id} | findById(id) | EmployeeResponse | dieselben |
| 04 | PUT /api/employees/{id} | update(id,request) | EmployeeResponse | ADMIN |
| 05 | PATCH /api/employees/{id}/status | updateStatus(id,request) | EmployeeResponse | ADMIN |
| 06 | DELETE /api/employees/{id} | archive(id) | string "OK" | ADMIN |
| 07 | GET /api/employees/search?q=... | search(query) | EmployeeResponse[] | ADMIN/MANAGER/EMPLOYEE |
| 08 | GET /api/admin/employees?page=0&size=20 | findAllDetails(page=0,size=20) | PageResponse<EmployeeDetailResponse> | ADMIN |
| 09 | GET /api/admin/employees/{id} | findDetailsById(id) | EmployeeDetailResponse | ADMIN |

Alle erfolgreichen Employee-Operationen HTTP 200, auch POST. Seite nullbasiert, size 1–100, Standard 20, sort id ASC. Admin-Detaildaten nur über Admin-Endpunkte. Kein Admin-Suchendpoint. Suche unpaginiert; Backend sucht Vorname/Nachname/E-Mail (case-insensitive) und Telefonnummer, keine archivierten Datensätze. Nicht aus normalen Suchresultaten administrative Details erfinden.

Create/Update: Namen NotBlank, 2–255 Zeichen; phone /^7\d{8}$/ lokal; email optional Email/max255; jobTitle optional max255. Antwort phone +221 plus lokale Nummer. PUT ersetzt alle Felder einschließlich nullable Werte, kein Partial. Backend normalisiert Namen/E-Mail und Telefonnummer; Create initial ACTIVE. Kein accountId, role, password, id oder employmentStatus im Create-Request. POST/PUT/PATCH liefern nur Basisdaten; bei Bedarf Admin-Details neu laden.

HTTP 400 Validierung, 401 ungültige Sitzung, 403 fehlende Berechtigung, 404 nicht gefunden, 409 Konflikt/Duplikat, 500 unerwarteter Fehler, 0 clientseitiger Netzwerkfehler. Duplikate auch gegenüber archivierten Identitäten möglich; Backend verbindlich. Keine automatische Wiederholung von Schreiboperationen.

## 6. EmployeeService (07.3)

ProvidedIn root, inject HttpClient, apiUrl '/api/employees', adminApiUrl '/api/admin/employees'. Alle neun Methoden aus Tabelle liefern Observable des data-Typs, HTTP generisch `ApiResponse<T>`, `.pipe(map(response => response.data))`. HttpParams immutable: `.set('page',page).set('size',size)` bzw. `.set('q',query)`. Kein Rollencheck, keine Subscription, keine Fehlerunterdrückung, keine Retry- oder Cache-Logik im Service. AuthInterceptor fügt JWT hinzu. Cold Observables: jeder Subscribe löst neuen Request aus. Component besitzt Subscription und UI-Zustand.

24 HTTP-Tests: Erstellung, cold observable, alle Methoden/URLs/Verben/Bodies, Standard/custom pagination, Suchparameter und leere Resultate, Admin-Endpunkte, leere Page, 400/401/403/404/409/500, Netzwerkfehler, unsubscribe/cancel, doppelte Subscription. Fixtures TEST_EMPLOYEE, TEST_EMPLOYEE_DETAILS, TEST_CREATE_REQUEST, TEST_UPDATE_REQUEST, createTestPage<T> (Namen lokal prüfen).

## 7. EmployeeList (07.4)

Route /employees, lazy EmployeeList. ADMIN nutzt findAllDetails; MANAGER/EMPLOYEE findAll. Kein Abruf administrativer Daten für andere Rollen. Anzeige Basisdaten (ID, Vorname, Nachname, Telefon), administrative Spalten email/jobTitle/employmentStatus nur ADMIN. Loading, Fehler, leere Liste, Erfolg, Aktualisieren; erste Seite 0/20. Pagination und Suche erst 07.7. Signals/computed, Lifecycle- und Session-Schutz, veraltete Responses nicht übernehmen. Konkrete Implementierung aus aktuellem employee-list.ts lesen, nicht anhand dieser Beschreibung ersetzen.

07.5 ergänzt RouterLink, `canCreateEmployee` computed (isAuthenticated && hasAllowedRole(role, ACCESS_POLICY.employeeManagement)), `.create-link` nur ADMIN, routerLink='/employees/create'. `canViewEmployees()`, `loadEmployees()`, `loading()` wurden in vorheriger Anleitung verwendet; aktuelle Namen prüfen. 28 Tests aus 07.4, +3 Link-Tests EL29–31 in 07.5. Router-Provider für Component-Tests.

## 8. EmployeeCreate (07.5)

`employees.routes.ts`: path '' pathMatch full lazy EmployeeList; path 'create' lazy EmployeeCreate mit canActivate [roleGuard] und data.roles ACCESS_POLICY.employeeManagement. Elternroute bleibt für alle drei Mitarbeiterrollen. Kein neuer adminGuard.

EmployeeCreate: NonNullableFormBuilder, ReactiveFormsModule, RouterLink, OnPush. Form mit fünf string-Controls firstName,lastName,phone,email,jobTitle. Validatoren auf getrimmte Werte (lokaler trimmedValidator-Adapter für wertbasierte Angular Validators; nicht universell). required/minLength2/maxLength255 für Namen, required/pattern für phone, email/maxLength255 für email, maxLength255 für jobTitle. buildRequest verwendet getRawValue(), trim aller Felder, optionale leere Strings → null.

Private Signal-State als discriminated union: idle | submitting | success(employee: EmployeeResponse) | error(message: string). Computed submitting, createdEmployee, errorMessage, canCreateEmployee. onSubmit: bei submitting oder bereits success return; ADMIN-Berechtigung prüfen; idle setzen; markAllAsTouched; invalid → kein POST; Request und lokale sessionVersion erfassen; submitting setzen; Form disable; service.create().pipe(takeUntilDestroyed(destroyRef)).subscribe. Erfolg nur für aktuelle berechtigte Sitzung übernehmen, Form reset (bleibt deaktiviert), success mit Employee-ID. Fehler: Form enable, Eingaben behalten, Fehlermeldung nach Status. Alte Session-Antworten/Fehler verwerfen, Form reset/enable, idle. backToList navigiert /employees, während submitting return.

Template: Breadcrumb, Pflichtfelder, Feldfehler erst touched, aria-invalid/aria-describedby, formGroup/formControlName/ngSubmit, novalidate. Submit bei invalid nicht deaktivieren, damit markAllAsTouched Fehler zeigen kann; während submitting deaktivieren. Erfolgspanel mit Name und ID, Hinweis kein Benutzerkonto erstellt, Button zurück. Keine automatische Navigation nach Erfolg (neuer Datensatz möglicherweise nicht auf erster Seite). Responsive SCSS, zwei Spalten Desktop, eine mobil <=768px. Fehler 409 verständlich, 400 allgemein, 0/500 warnen vor unklarem Schreibresultat und empfehlen Liste zu prüfen. Kein automatischer POST-Retry; Abbruch einer Subscription garantiert keinen Backend-Rollback.

36 Tests EC01–36: Initialisierung/ungültiges Formular, Pflichtfelder/Whitespace/Längen/Telefon/E-Mail, optionale Felder, exakter Body/trim/null, MANAGER/EMPLOYEE/anonym abgelehnt, submitting/Mehrfachsubmit/Erfolg/erneuter Submit verhindert, 400/403/409/500/0, Eingaben behalten/erneuter Versuch, Destroy-Unsubscribe, alte Session-Erfolge und Fehler verwerfen, Abbrechen/Erfolgsnavigation, echte DOM-Input- und Submit-Events. Test-Mocks mit Signals und Subject/Observable/of/throwError. 12 Mutationen vorgesehen (Validatoren, null, Rolle, Guards, 409, Reset, Lifecycle, Session, Route).

Bekannte Grenzen: kein Feldmapping von Backend errors; kein Unsaved Changes Guard; Sidebar/Breadcrumb können trotz laufendem POST navigieren; kein vollständiger reaktiver Form-Reset bei Identitätswechsel innerhalb derselben Instanz; kein Employee-Idempotency-Key; kein vollständiger Schutz bei Observable-Completion ohne next/error (bei normalem HttpClient-Erfolg nicht erwartet). Angular/Jakarta E-Mail-Validatoren können abweichen. Keine ungefragte Großrefaktorierung, aber bei Weiterentwicklung bewusst prüfen.

## 9. Testarchitektur und bereits gelöste Fehler

Baseline-Verlauf: 132 (07.1.6), 156 (07.3), 183 (07.4), 226 (07.5). 07.5 +36 Create, +3 List, +4 Routing. 26 Routing-Tests insgesamt. RT23 ADMIN /employees/create erlaubt, RT24 MANAGER und RT25 EMPLOYEE → dashboard, RT26 anonym → login.

**Routing-Harness-Fix:** In app.routes.spec.ts wird RouterTestingHarness bereits im beforeEach erzeugt. RT23–26 dürfen NICHT nochmals `RouterTestingHarness.create()` aufrufen. Bestehenden harness verwenden. Fehler war `Only one harness should be created per test.` Alle vier Tests nach Korrektur laut Nutzer erfolgreich. Für verschachtelte Routen ist ApplicationLayout der aktivierte Root-Typ; Kindkomponente im routeNativeElement prüfen. Aktuelles Setup vor neuen Tests lesen.

**HTTP-Teardown-Fix:** Bei JWT-Mutation blieb /api/auth/me offen, httpTesting.verify() warf Exception und weitere Tests scheiterten durch fehlendes Reset. In HTTP-Specs exception-sicheres Cleanup beibehalten:

```ts
afterEach(() => {
  try { httpTesting.verify(); }
  finally { TestBed.resetTestingModule(); }
});
```

Zusätzlich vorhandenes Cleanup erhalten. provideHttpClient() vor provideHttpClientTesting(). verify() prüft unmatched Requests; auch gematchte Requests explizit flushen/error/cancel. Keine Fehler verschlucken. JWT-only-Mutation muss ST01 und ST03 scheitern lassen; ST03 wegen Initialisierungslogik im Interceptor. Ohne Mutation 14/14 Security-Tests. Andere Security-Tests: Login/me Fehler, Logout cancels me, 401 vs 403, alte 401 bei gleicher/anderer JWT, Permissions löschen, Accounts-Route. TestBed-Isolation nicht durch willkürliche Änderungen an Produktionscode reparieren.

Mutationstest-Standard: genau eine Änderung, erwartete fachliche Assertion muss fehlschlagen, Original wiederherstellen, abschließende volle Regression. TypeScript-Mutationen separat mit tsc. Keine Tests behaupten, die nicht ausgeführt wurden. Tests mit Test-ID und klarer fachlicher Aussage; DOM und Request-Vertrag prüfen, nicht nur truthy.

## 10. Nächste Schritte – Modul 07.6 in fünf Einheiten

### 07.6.1 EmployeeEdit – Daten laden (JETZT)

- Aktuelle EmployeeList, employees.routes.ts, AuthService, Service und Testsetup lesen; Baseline bestätigen.
- ADMIN-only Edit-Route mit dynamischer ID (Vorschlag `/employees/:id/edit`, vor Umsetzung bestehende Konvention prüfen). Statische create-Route nicht versehentlich als ID behandeln. Edit-Link nur ADMIN.
- ActivatedRoute/paramMap verstehen; ID als positive sichere Ganzzahl validieren, ungültige IDs ohne Request behandeln. Nicht blind Number(null) verwenden. Route-Parameteränderungen innerhalb derselben Komponenteninstanz berücksichtigen (switchMap oder gleichwertiger Ansatz).
- findDetailsById verwenden, niemals findById für administrative Bearbeitung. Loading/error/not found/success; keine alten Daten beim ID-/Sitzungswechsel anzeigen. Destroy und veraltete Antworten absichern. HTTP 404/403/0/500; 401 Interceptor beachten.
- Erst Datenladefluss und Anzeige absichern, noch kein PUT/PATCH/DELETE. Tests für ID, Rolle, Laden, Fehler, Parameterwechsel, Session, Destroy, Routing, Link. Testanzahl erst nach Implementierung festlegen.

### 07.6.2 EmployeeUpdate

Reactive Form mit Details vorbelegen; null → ''; +221 bei bestätigtem Format entfernen, lokales 9-stelliges Format validieren; patchValue vs setValue erklären. Gemeinsame Create/Edit-Validatoren nur bei sinnvoller kleiner Extraktion. PUT vollständiger EmployeeUpdateRequest, keine Statusänderung im Body. Loading/Fehler/Erfolg, Konflikte, Doppel-Submit, Session/Lifecycle, bei Bedarf Details neu laden. Telefonänderung kann Backend-Session des verknüpften Kontos invalidieren. Selbstbearbeitung als ADMIN berücksichtigen.

### 07.6.3 Employment Status

PATCH /api/employees/{id}/status mit `{employmentStatus:'ACTIVE'|'INACTIVE'}`. Beschäftigungsstatus ist nicht Account-Status. Backend erhöht bei Änderung Session-Version eines verknüpften Kontos; alte JWT ungültig. Statusantwort enthält Status nicht, Admin-Details nachladen. Keine optimistische Statusannahme ohne Serverbestätigung. Bestätigung, Konflikte, Selbständerung und Sitzungsfolgen prüfen.

### 07.6.4 Archive

DELETE /api/employees/{id} ist Soft Archive, nicht physisches Löschen. ADMIN-only, Bestätigungsdialog, keine offenen/laufenden Aufträge, sonst 409. Verknüpftes aktives Konto wird deaktiviert, Session-Version erhöht; BLOCKED usw. nicht überschreiben. Erfolgsantwort data 'OK'. Liste neu laden/navigieren, keine archivierten Datensätze in normalen Listen. Restore später separat nach Backend-Vertrag.

### 07.6.5 Integration & Security

Vollständige Regression, Mutationstests, manuelle Browser/Postman-Abnahme mit synthetischen Daten. ADMIN/MANAGER/EMPLOYEE/anonym, alte JWT, Selbständerung, Netzwerkunterbrechung, 404/409, keine vertraulichen Details für Nicht-ADMIN. Git-Diff und Commit nach Abstimmung.

### Danach

Historische Planung (inzwischen durch die vereinbarten Ziele ersetzt): 07.7 Pagination & Search; ursprünglich 07.8 Integration & Acceptance. Aktuell: 07.7 ist abgeschlossen, 07.8 behandelt die Kundenverwaltung (Details oben). 08 Account Management bleibt gesondert zu vereinbaren. Employee-Profil und Benutzerkonto getrennt. Nur ADMIN erstellt Mitarbeiterkonten via POST /api/accounts/employees mit employeeId,password,role MANAGER oder EMPLOYEE; ADMIN-Rolle dort verboten. Erster ADMIN per Flyway V10 Bootstrap, keine öffentliche Registrierung.

## 11. Übergreifende offene Architekturthemen

Runtime-DTO-Validierung fehlt; AuthService prüft null, malformed undefined könnte problematisch sein. Kein automatisches Refresh von Identität/Rollen, keine vollständige reaktive Revalidierung aktiver Routen, kein Inaktivitätslock, kein globaler Session-Cancellation-Mechanismus für alle Fachrequests. Root App effect nutzt router.url (kein Signal), mögliche konkurrierende Initialnavigation prüfen falls relevant. Keine E2E-Framework-Einführung bisher. Keine Offline-Synchronisierung. Backend bleibt maßgeblich. Kiosk später: Logo-Ruhebildschirm, persönliche Logins, keine fremden Entwürfe, Inaktivität sperrt Sitzung.

## 12. Quellen- und Verifikationsstand

Diese Übergabe beruht auf dem Gespräch bis 07.5, dem ursprünglichen Backend-Kontext (30.11.2026) und den separat bereitgestellten Auth-Dateien. Die Auth-Datei mit JWT-only-Mutation ist historisch, nicht als aktueller Produktionsstand zu verwenden. Der aktuelle lokale Angular-Stand nach 07.5 liegt hier nicht als vollständiger Quellcode vor. Alle konkreten Signaturen und Tests vor Änderungen im Repository abgleichen. Keine unabhängige Kompilierung oder Testausführung für diese Übergabe. Die folgende Anlage bewahrt den ursprünglichen fachlichen Backend-Kontext; historische Aussagen über noch fehlendes /me und Frontend sind durch die oben dokumentierte Entwicklung überholt.

---

# Anlage: Ursprünglicher Backend-Projektkontext (historisch)

# Jobflow - Projektkontext

Stand: 30. November 2026. Diese Datei beschreibt den aktuellen vereinbarten Stand.
Code und Tests bleiben massgeblich. Keine Passwoerter, Hashes oder JWT-Secrets hier ablegen.

## Fachmodell und Rollen

- Ein Kunde hat mehrere Auftraege. Jeder Auftrag hat genau einen Kunden und einen
  annehmenden Mitarbeiter (acceptedByEmployee); dies ist keine Arbeitszuweisung.
- Admin und Manager nehmen Auftraege an, korrigieren sie und bearbeiten Rechnungen.
  Der annehmende Mitarbeiter muss der angemeldete aktive Mitarbeiter sein.
- Normale Mitarbeiter duerfen Auftraege und Rechnungen lesen, aber nicht aendern.
- Nur Admin darf Jobs/Katalogpreise anlegen oder aendern und Datensaetze archivieren.
  ADMIN, MANAGER und EMPLOYEE lesen den Job-Katalog; CUSTOMER nicht.
- Kunden sehen nur eigene Auftraege, Rechnungen und ihr eigenes Profil.
- Auftrag und genau eine Rechnung entstehen gemeinsam in einer Transaktion.
- Auftrag enthaelt mindestens eine Position; der Client sendet nur jobId und quantity.
  Preis und Einheit uebernimmt der Server aus dem Katalog. Mitgesendete alte Preis-
  oder Einheitfelder haben keine Wirkung. Waehrung in Antworten: FCFA.
- Einheiten: piece = positive ganze Mengen; kg = positive Dezimalmengen mit bis zu
  drei Nachkommastellen. Katalogpreise erlauben bis zu zwei Nachkommastellen.
- Bestehende Positionen behalten bei Mengenaenderungen ihre gespeicherten Preise und
  Einheiten. Neue Leistungen uebernehmen den aktuellen Katalogpreis. Das Entfernen
  einer Leistung und spaetere erneute Hinzufuegen behandelt sie als neue Position.
- Rechnungen speichern Kundendaten, annehmenden Mitarbeiter, Positionen und Preise
  als historischen Stand; spaetere Stamm-/Katalogaenderungen schreiben ihn nicht um.
- NORMAL: Annahmedatum plus drei Kalendertage; alle sieben Tage zaehlen.
  EXPRESS: sofort; 50 Prozent Zuschlag auf die gesamte Zwischensumme.
- Statusfolge: OPEN -> IN_PROGRESS -> COMPLETED -> COLLECTED. Vor Fertigstellung
  ist CANCELLED moeglich. Nach Fertigstellung/Storno sind Inhalte gesperrt.
- Zahlung sofort oder spaeter. paid wird aus amountPaid >= totalAmount abgeleitet,
  nicht separat gespeichert. Rechnung 0/0 ist gedeckt. Negative Zahlungen und
  Ueberzahlungen sind unzulaessig. Betragssenkung unter amountPaid wird abgelehnt.
- Stornierung erhaelt historische Betraege und Zahlung; Saldo ist null. Es gibt
  bisher keinen Rueckerstattungs- oder separaten Teilzahlungsprozess.
- Auftrag und Rechnung werden gemeinsam archiviert/wiederhergestellt. Unbezahlte,
  nicht stornierte Rechnungen verhindern die Archivierung beider.
- Restore verlangt einen nicht archivierten Kunden und aktiven, nicht archivierten
  Mitarbeiter. Offene/laufende Auftraege verhindern Mitarbeiterarchivierung.

## API-Vertrag fuer das Frontend

- POST /api/auth/login: Mitarbeiter/Admin/Manager; lokale 9-stellige Nummer ohne
  +221 und Klartextpasswort. Antwort data.token. JWT_SECRET ist kein Passwort.
- POST /api/accounts/employees: nur Admin; employeeId bezeichnet den Kontoinhaber.
  Erlaubte neue Rollen EMPLOYEE oder MANAGER. ADMIN wird hier mit HTTP 400 abgelehnt.
- POST /api/customers legt nur das Kundenprofil an. Ein Kundenkonto entsteht
  automatisch bei der ersten Rechnung; kein separater Registrierungsendpunkt.
- POST /api/auth/customers/login: lokale Nummer und freigegebene Rechnungsnummer.
  Archivierte/stornierte/gesperrte Rechnungsnummern erlauben keinen neuen Login.
- POST /api/assignments: acceptedByEmployeeId bezeichnet den Annehmenden.
  employeeId bleibt Eingabealias und veraltetes Antwortfeld fuer Bestandsclients.
  Die Kontoanlage verwendet weiterhin employeeId, nicht acceptedByEmployeeId.
- Normale Antworten verwenden data, paginierte Listen meist data.content.
  Archivlisten und Rechnungshistorie verwenden direkt content. Anlegen liefert 200;
  Aktionen ohne Antwortobjekt liefern 200 mit leerem Body.
- Login-Antwort liefert derzeit nur den Token. Ein Benutzerinfo-Endpunkt, eine
  Browser-CORS-/Proxy-Konfiguration und Frontend-Sitzungshandhabung sind vor der
  durchgaengigen Browserintegration noch zu pruefen/ergaenzen.

## Wiederholungssichere Auftragsannahme

POST /api/assignments akzeptiert den optionalen Header Idempotency-Key (UUID).
Ohne Header bleibt die bisherige Erstellung ohne Wiederholungsschutz bestehen.
Das Frontend erzeugt die UUID einmal je Vorgang und behaelt UUID und Request-Body
bei Netzwerkfehlern. Fuer einen neuen Vorgang eine neue UUID verwenden.

- Gleiche Kennung und gleicher Inhalt: HTTP 200 mit urspruenglicher Antwort und
  denselben Auftrags-/Rechnungs-IDs; auch bei parallel eintreffenden Wiederholungen.
- Gleiche Kennung mit anderem fachlichem Inhalt: HTTP 409, keine weitere Anlage.
- Ungueltige UUID: HTTP 400, keine Anlage.
- Fehlgeschlagene Annahme: Auftrag, Rechnung, Zahlung und Kennung werden gemeinsam
  zurueckgerollt. Derselbe Vorgang kann nach Behebung des Fehlers erneut gesendet werden.
- Kennungen gelten pro Konto-ID, bleiben nach Neustart erhalten und laufen nicht
  automatisch ab. Die urspruengliche Antwort bleibt ein Annahmesnapshot. Den aktuellen
  Stand bei Bedarf mit GET /api/assignments/{id} laden.
- V18: gespeicherte Ergebnisse und 64 Datenbank-Sperrzeilen; Schutz gilt ueber mehrere
  App-Instanzen. Keine Wiederverwendung fremder Entwuerfe bei Benutzerwechsel.
- Zwischenspeicherung der Formulare und Verhinderung mehrfacher Klicks sind zusaetzlich
  im kuenftigen Frontend umzusetzen; das Backend implementiert diese UI-Funktionen nicht.

## Technik, Einrichtung und Migration

- Java 21, Spring Boot 3.5.14, Maven Wrapper, PostgreSQL und Flyway V1 bis V18.
- Veroeffentlichte Migrationen unveraendert lassen. Ein Flyway-Callback schuetzt
  lange Mitarbeiternamen beim Upgrade ueber V13; V14 erweitert das Namensfeld.
- V15 serialisiert rollenuebergreifende Telefonidentitaeten mit einer Sperrzeile.
- V16 ergaenzt Job-Einheiten. Bestehende Jobs erhalten piece; Gewichtsleistungen
  muss Admin vor neuen Annahmen auf kg stellen. Alte Positionssnapshots bleiben erhalten.
- V17 verlangt Auftragszuordnung und nicht leere Rechnungsnummern, verhindert negative
  Zahlungen/Ueberzahlung und entfernt die redundante paid-Spalte. Inkonsistente Altdaten
  stoppen das Upgrade; keine erfundenen Zuordnungen, Nummern oder Zahlungen.
- V18 implementiert Wiederholungsschutz fuer die Annahme.
- Pflichtvariablen: DB_PASSWORD, JWT_SECRET, BOOTSTRAP_ADMIN_FIRST_NAME,
  BOOTSTRAP_ADMIN_LAST_NAME, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PHONE,
  BOOTSTRAP_ADMIN_PASSWORD_HASH. DB_USERNAME hat Standard postgres.
  SPRING_DATASOURCE_URL kann die Verbindungs-URL ueberschreiben.
- Bootstrap-Telefonnummer normalisiert mit +221; Hash ist BCrypt zum bekannten
  Klartextpasswort. Bootstrap-Werte roh uebergeben; Apostrophe werden sicher maskiert.
- V10 erstellt den ersten Admin einmalig. Bootstrap ist keine automatische Wiederherstellung
  nach Tabellenloeschung. Fuer vollstaendige Abnahme eine neue leere Testdatenbank verwenden;
  alte flyway_schema_history nicht uebernehmen und keine einzelnen Eintraege loeschen.
- Manuelles Leeren interner Sperrtabellen zerstoert notwendige Referenzdaten.
  Das PostgreSQL-Testprofil stellt diese fuer automatisierte Tests wieder bereit;
  die normale Anwendung tut das nicht automatisch.
- JWT prueft Konto-ID und Session-Version sowie Kontostatus, Archivierung und Beschaeftigung.
  Wechsel des JWT_SECRET macht alte Tokens ungueltig. Einzelne Rechnungsnummer sperren
  verhindert neue Logins, widerruft aber nicht automatisch bereits ausgestellte Kunden-JWTs.
- Login-Limiter: begrenzte Caffeine-Caches, 15 Minuten, 5 Versuche je Nummer und 30 je IP.
  LOGIN_TRUSTED_PROXIES nur fuer tatsaechlich vertrauenswuerdige Proxys konfigurieren.
- Windows: .\mvnw.cmd test; offline -o nur mit vollstaendig vorhandenem Maven-Cache.
  In der Sandbox kann ein expliziter maven.repo.local-Pfad erforderlich sein.
- IntelliJ muss Java 21 unterstuetzen. Die alte Version 2021.3 verursachte Modifier.SEALED;
  Community 2025.2.6.5 wurde parallel installiert und vom Nutzer erfolgreich verwendet.
- HELP.md enthaelt lokale Beispiele und ist derzeit durch .gitignore ausgeschlossen.

## Gepruefter Stand und Abnahme

Letzter vollstaendiger automatisierter Lauf: 30. November 2026, 227 Tests,
keine Fehler, Fehlschlaege oder uebersprungenen Tests. Dazu gehoeren reale
Admin-/Manager-Logins mit JWT, Rollenmatrix, Kundentrennung, Katalogpreis-/Mengenregeln,
Migrationen, Zahlungsintegritaet, Archivierungsrennen und sechs Idempotenz-API-Tests.
MockMvc prueft Spring-Security-Filter; PostgreSQL-Integration verwendet die Testdatenbank.
Das ersetzt keine manuelle Browser-, Netzwerk- oder Deployment-Abnahme und beweist keine
allgemeine Fehlerfreiheit. Eine reine Dokumentationsaenderung erfordert keinen neuen Testlauf.

Manuelle Anleitung: output/pdf/Jobflow_Postman_Abnahmetest.pdf.
Generator: tmp/pdfs/build_guide.py. Die PDF enthaelt URLs, Bodies, Rollen, Sollwerte,
Bootstrap/Reset, Preisregeln und eigenstaendige Wiederholungstests.
Ergebnisse und bewusst akzeptierte Restprobleme werden vom Tester dokumentiert;
dieser Kontext behauptet keine bereits erteilte manuelle Freigabe.

## Vereinbartes Frontend und Kiosk (noch nicht implementiert)

Angular/TypeScript als responsive Web-App empfohlen; mobile Verpackung spaeter optional.
Kiosk ist ein zentraler Arbeitsplatz fuer berechtigte Mitarbeiter, keine Kundenselbstbedienung.
Ruhebildschirm zeigt Firmenlogo ohne Kundendaten; Beruehrung oeffnet Login.
Nach Login klickbare Auftraege nach Status mit Suche, Kundeninfos, Frist und Rechnung.
Rollen steuern Aktionen. Inaktivitaet sperrt Sitzung und zeigt Logo; erneute Anmeldung noetig.
Persoenliche Konten statt gemeinsamer Ladenanmeldung; sicherer Benutzerwechsel ohne fremde
Entwuerfe. Offline-Annahme und Hintergrund-Synchronisierung sind bisher nicht umgesetzt.

Dokumentationsabgleich zur Nutzerabnahme von 07.7.1 am 10. Dezember 2026: beide context/AGENTS sowie README/HELP aktualisiert. Reine Dokumentationsänderung; keine erneuten Anwendungstests.

Abnahme-Nachtrag 07.7.2, 10. Dezember 2026: Nutzer bestätigt „Genehmigt“. Alle sechs Dokumentationsdateien abgeglichen; keine Codeänderung oder erneuten Anwendungstests. Commits führt der Nutzer aus.

Bereinigung (12. Dezember 2026): ausschließlich die vom Nutzer benannte versehentliche untracked Datei mit abschließendem Punkt im Frontend-Stammordner gelöscht und Abwesenheit geprüft. Keine Anwendungsänderung, Tests, Staging oder Commit.
