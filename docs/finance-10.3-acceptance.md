# 10.3 – Ausgaben und Einzelbuchungsdesign abnehmen

Status: implementiert/automatisch geprüft; manuelle Abnahme offen.10.2 vom Nutzer bestanden. Backend neu starten (V25), Frontend aktualisieren, als ADMIN neu anmelden. Nur Testbuchungen, kein echtes Geld bewegen. Zwischen Aktionen bestätigtes Ergebnis mit **Vorgang abschließen** schließen.

## Hauptfall

1. Finanzen öffnen: kompakte Rechnungslinks in Einzelbuchungen prüfen. Vollständige Nummer per Tooltip/zugänglichem Namen, richtige Rechnung beziehungsweise Rechnungsarchiv beim Öffnen.
2. Für aktuellen Dakar-Zeitraum Basiswert des Ergebnisses notieren (B). Finanzen→Ausgaben→Ausgabe anlegen: Kategorie Strom, Beschreibung ABNAHME Strom, Soll1000 f, heutiges Belegdatum. Fälligkeit optional. Speichern bestätigen.
3. Erwartet genau ein offener Kostenposten,1000 f Rest,0 f netto ausgezahlt. Ergebnis weiterhinB. Kein Zahlungsdatum frei wählbar.
4.600 f bar auszahlen und bestätigen. Erwartet PARTIAL,600 f netto/400 f Rest, genau ein Auszahlungseintrag mit Erfasser/Zeit/Originalbetrag; Finanzübersicht nach Neuöffnen/AktualisierenB−600 f.
5. Auf dieser Auszahlung Lieferantenerstattung100 f wählen, CASH und Pflichtgrund. Vorschau900 f Soll/500 f netto/400 f Rest. Bestätigen: genau dieser Stand; Original bleibt plus REFUND, FinanzübersichtB−500 f.
6. Vorhandene600-f-Auszahlung nach Teilrefund nicht mehr als vollständige Fehlbuchung rücknehmbar. Auszahlung0/mehr als Rest/fehlende Methode/Erstattung ohne Grund abweisen, Beträge und Journal unverändert.
7. Metadatenänderung mit Grund: gespeicherter neuer Text; Änderungsverlauf zeigt vorher/nachher und Erfasser. Keine zusätzliche Geldbewegung.
8. Kostenposten mit Pflichtgrund stornieren: Status CANCELLED, Rest0, netto500 f bleibt; Ergebnis unverändertB−500 f. Keine neue Auszahlung möglich, keine automatische Rückzahlung.
9. Restliche500 f Lieferantenrefund gegen originale600-f-Auszahlung simulieren: weiterhin CANCELLED/Rest0, netto0; Ergebnis wiederB. Soll bleibt nach Storno900 f als historische Verpflichtung, kein neu eröffneter Rest.

## Separater Rücknahmefall

10. Separaten Testposten500 f anlegen,200 f auszahlen. Vollständige unberührte Auszahlung mit Pflichtgrund zurücknehmen: Original plus REVERSAL,0 f netto/500 f Rest. Ergebnis des Originalzeitraums bereinigt, keine tatsächliche Lieferantenrückzahlung behauptet. Zweite Rücknahme gesperrt.

## Weitere Kontrollen

- Liste suchen, Status filtern, aktualisieren und bei genügend Datensätzen Seite wechseln. Unzureichende Mehrseitigkeit als Nicht geprüft melden.
- Zahlungsart Bar/Orange Money/Wave; Buchungstag immer Server-Erfassungstag in Dakar, auch bei altem Belegdatum.
- Gleiche Ausgabenrechnung in zwei angemeldeten Ansichten: alte Version nach anderer Buchung wird abgewiesen, frischen Stand bewusst laden. Parallele/doppelte Requests zusätzlich automatisiert geprüft.
- Bei kontrolliertem Offline-Test nur dieselbe eingefrorene Anfrage wiederholen; kein neuer Schlüssel/Write, solange unklar. Nach bestätigtem Write und ausgefallenem GET nur gespeicherten Stand prüfen. Keine erzwungenen echten Geldbewegungen nötig.
- MANAGER/ACCOUNTING/EMPLOYEE/CUSTOMER: kein Ausgaben-/Finanzzugang, authentifizierte API403. Reload-Loginrückleitung allein kein Rollenbeweis.
- FR/EN/DE/Wolof-Fallback, schmale Ansicht, sichtbare Fehler und Tastaturdialoge. Keine Eingabeverluste beim Sprachwechsel.
- Fixkosten-/Gehaltsvorlagen noch nicht vorhanden; nicht als fehlgeschlagene10.3-Funktion bewerten. Vollständige historische Kostenerfassung nicht aus technischer Formel ableiten.

[API und Rechenregeln](../../../jobflow-management-api/jobflow/docs/finance-10.3-api.md).

## Aktueller Nutzerbefund

Teilabnahme 10.3: Nutzer bestätigt Lieferantenerstattung bei stornierter Ausgabe: netto ausgezahlt und Rest 0 f, Status bleibt storniert, Finanzübersicht stimmt. Keine pauschale Freigabe aller übrigen Fälle. Nächster manueller Schritt: separater unberührter 200-f-Auszahlungseintrag auf neuer 500-f-Testausgabe als Fehlbuchung vollständig zurücknehmen; keine weiteren Tests ausgeführt.

Teilabnahme 10.3: Nutzer bestätigt vollständige Fehlbuchungsrücknahme: netto ausgezahlt 0 f, Rest 500 f, Original und Rücknahme im Journal, zweite Rücknahme gesperrt, Finanzübersicht korrekt. Nächster manueller Schritt: ungültige Auszahlung/Erstattung und Pflichtgrund prüfen; übrige Abnahme bleibt offen. Dokumentationsänderung ohne erneuten Testlauf.

Teilabnahme 10.3: Nutzer bestätigt ungültige Auszahlungen verhindert; netto 0 f, Rest 500 f, Journal und Finanzübersicht unverändert. Nutzer möchte aktuellen Gesamtimplementierungsstand versionieren; Git-Befehle für separaten Zwischenstand-Commit je Repository bereitgestellt, kein Commit durch Agenten. Beide Repositories stehen auf master und enthalten auch frühere App-/Design-/I18n-Änderungen; Snapshot umfasst diese, nicht nur 10.3. Nächster manueller Fall: veralteten Ausgabenstand in zwei Ansichten ablehnen. Gesamtabnahme 10.3 weiterhin offen; keine neuen Anwendungstests bei Dokumentationsänderung.

Teilabnahme 10.3: Nutzer meldet Zwischenstand committet (keine Commit-IDs durch Agenten geprüft). Veralteter Ausgabenstand korrekt abgelehnt; nach Neuladen netto 100 f, Rest 400 f, keine doppelte Buchung. Nächster manueller Schritt: Rollenprüfung Finanz-/Ausgabenbereich für MANAGER, ACCOUNTING, EMPLOYEE und CUSTOMER. Gesamtabnahme 10.3 weiter offen. Nur Dokumentation geändert, kein erneuter Anwendungstest.

Teilabnahme 10.3: Nutzer bestätigt Rollenprüfung bestanden. MANAGER, ACCOUNTING, EMPLOYEE und CUSTOMER haben keinen Finanz-/Ausgabenzugriff; API liefert 403. ADMIN kann Finanzen und Ausgaben öffnen. Nächster manueller Schritt: Ausgabenliste Suche, Statusfilter, Aktualisierung und ggf. Seitenwechsel. Gesamtabnahme 10.3 weiter offen; keine neuen Anwendungstests bei Dokumentationspflege.

Teilabnahme 10.3: Nutzer bestätigt Ausgabenlistensuche, Statusfilter und Aktualisieren korrekt; Beträge und Journal unverändert. Seitenwechsel mangels weiterer Seiten ausdrücklich NICHT GEPRÜFT. Nächster manueller Schritt: Sprachwechsel mit erhaltenen Formulareingaben, Wolof-Fallback, schmale Darstellung und Tastaturbedienung im Ausgabenbereich. Gesamtabnahme weiter offen; keine Anwendungstests für Dokumentationspflege.

Teilabnahme 10.3: Nutzer bestätigt Sprachwechsel, schmale Ansicht und Tastaturbedienung korrekt. Eingaben bleiben erhalten, nichts gespeichert. Nächster manueller Schritt: Beschreibung einer bestehenden Ausgabe mit Pflichtgrund ändern und Änderungsverlauf sowie unveränderte Beträge/Journal prüfen. Gesamtabnahme weiter offen; Seitenwechsel nicht geprüft. Keine Anwendungstests für Dokumentationspflege.

Teilabnahme 10.3: Nutzer bestätigt Beschreibungsänderung gespeichert, Pflichtgrund geprüft, Änderungsverlauf korrekt; Beträge, Zahlungsjournal und Finanzübersicht unverändert. Nächster manueller Schritt: aktive Testausgabe Soll 500 f/netto 100 f/Rest 400 f, Lieferantenteilerstattung 40 f mit Pflichtgrund und Vorschau; erwartet Soll 460 f/netto 60 f/Rest 400 f. Noch kein Bestehen dieses nächsten Falls behaupten. Gesamtabnahme offen, Seitenwechsel nicht geprüft; keine Anwendungstests für Dokumentationspflege.

Teilabnahme 10.3: Nutzer bestätigt aktive Lieferantenteilerstattung korrekt: Soll 460 f, netto ausgezahlt 60 f, Rest 400 f; Pflichtgrund, Journal und Finanzübersicht stimmen. Nächster manueller Schritt: Übererstattung über verbleibende 60 f, Solländerung unter netto 60 f und vollständige Fehlbuchungsrücknahme nach Teilrefund verhindern. Keine erfolgreiche Ausführung dieser nächsten Prüfungen behaupten. Gesamtabnahme offen, Seitenwechsel nicht geprüft; keine Anwendungstests für Dokumentationspflege.

Teilabnahme 10.3: Nutzer bestätigt alle drei Schutzregeln (Übererstattung, Soll unter Nettoauszahlung, Rücknahme nach Teilrefund) korrekt; Soll 460 f/netto 60 f/Rest 400 f unverändert, Journal und Finanzübersicht korrekt. Nächster manueller Schritt: zusätzliche Auszahlung 20 f Orange Money und 30 f Wave; erwartet netto 110 f/Rest 350 f, getrennte Journaleinträge und Zahlungsartfilter. Gesamtabnahme offen; Seitenwechsel nicht geprüft. Nur Dokumentation, keine neuen Anwendungstests.

Teilabnahme 10.3: Nutzer bestätigt Orange Money und Wave korrekt; netto ausgezahlt 110 f, Rest 350 f, Journal, Zahlungsartfilter und Finanzübersicht stimmen. Nächster manueller Schritt: älteres Belegdatum von serverseitigem Auszahlungstag Dakar unterscheiden; künftiges Belegdatum ablehnen. Gesamtabnahme weiterhin offen, Seitenwechsel nicht geprüft. Keine Anwendungstests für reine Dokumentationspflege.

Teilabnahme 10.3: Nutzer bestätigt Datumsprüfung korrekt: künftiges Belegdatum abgelehnt, Auszahlung zählt heute, netto 10 f/Rest 90 f, Finanzübersicht korrekt. Nächster manueller Schritt: kontrollierter Offline-Fehler und bewusster identischer Wiederholungsversuch ohne neue Anfrage/Schlüssel; Transportunsicherheit nicht mit nachweislich serverseitig verarbeitetem Request verwechseln. Gesamtabnahme offen, Seitenwechsel nicht geprüft. Keine neuen Anwendungstests für Dokumentationspflege.

Teilabnahme 10.3: Nutzer bestätigt Offline-Test bestanden: identische bewusste Wiederholung bucht genau einmal 5 f, netto 15 f/Rest 85 f, Journal/Finanzübersicht korrekt. Antwortverlust nach tatsächlichem Servercommit damit nicht manuell bewiesen. Designänderung auf Nutzerwunsch: Abschluss-, Replay- und Standprüfungsaktionen als kontrastreiche dunkelblaue Primärbuttons mit sichtbarem Fokus, größerer Fläche, mobil voller Breite; Hinweise erklären nächsten Klick ohne automatische Wiederholung. FR/EN/DE plus WO-Fallback gepflegt. TypeScript App, 15 bestehende ExpensePage-Tests und Produktionsbuild erfolgreich; bekannte pako-Warnung. Eingeschränkter Build scheiterte an Dateizugriff, autorisierter Build erfolgreich. Designnachabnahme jetzt offen; Gesamtabnahme 10.3 offen, Seitenwechsel nicht geprüft.
Designnachprüfung: bestätigtes Ergebnis zeigt deutlichen Abschlussbutton/Handlungshinweis; Offlinezustand zeigt deutlichen Replaybutton/Verbindungshinweis; schmale Ansicht und Tastaturfokus prüfen. Kein neuer Offline-Test erforderlich, wenn nur die optische Nachprüfung erfolgt.

Designnachbesserung 10.3 auf Nutzerwunsch: Aktionsbuttons Abschluss/Replay/Standprüfung auf 56px Mindesthöhe, 1rem/700 Schrift, mehr Innenabstand und kräftigeren Schatten vergrößert. Rechts unter dem Hinweistext positioniert; Trennlinie hebt Handlungsbereich von Statusmeldung ab, mobil volle Breite. Produktionsbuild nach Größen- und Positionsanpassung erfolgreich, bekannte pako-Warnung; keine neuen Verhaltenstests bei reiner CSS-Änderung. Optische Nutzerabnahme dieser letzten Anpassung offen; keine weitere fachliche Abnahme daraus ableiten.

Teilabnahme 10.3: Nutzer bestätigt letzte Größe und Platzierung der hervorgehobenen Aktionsbuttons passend, alles funktioniert korrekt. Designnachabnahme für diese Buttons bestanden. Nächster manueller Schritt: kompakte Rechnungslinks unter Finanz-Einzelbuchungen auf Lesbarkeit, volle Referenz, korrektes Rechnungsziel sowie ggf. archivierte Quelle prüfen. Gesamtabnahme 10.3 weiterhin offen, Seitenwechsel mangels Daten nicht geprüft. Reine Dokumentationspflege ohne neue Anwendungstests.

Teilabnahme 10.3: Nutzer bestätigt Rechnungslinks gut lesbar, korrektes Rechnungsziel, Beträge unverändert. Tooltip und archivierte Rechnungsquelle nicht ausdrücklich bestätigt, daher keine gesonderte Freigabe behaupten. Nächster manueller Schritt: aktive Testausgabe Soll 460 f/netto 110 f/Rest 350 f vollständig mit 350 f bar bezahlen; erwartet netto 460 f/Rest 0 f/PAID, weitere Auszahlung gesperrt. Gesamtabnahme offen; Seitenwechsel nicht geprüft. Keine Anwendungstests für Dokumentationspflege.

Teilabnahme 10.3: Nutzer bestätigt volle Restzahlung korrekt: netto 460 f, Rest 0 f, Status Bezahlt, weitere Auszahlungen gesperrt, Journal/Finanzübersicht korrekt. Nächster abschließender fachlicher Abnahmeschritt: Tages-/Wochen-/Monatsübersicht und Ergebnisformel mit Auszahlungen/Erstattungen abgleichen; keine automatischen Buchungen durch Filterwechsel. Gesamtabnahme noch nicht abschließend genehmigt. Manuell ungeprüft bleiben Seitenwechsel mangels Daten, archivierte Rechnungsquelle und tatsächlicher Antwortverlust nach Servercommit (letzterer automatisiert abgesichert). Keine Anwendungstests bei Dokumentationspflege.

## Abschluss 10.3 – Nutzerfreigabe

10.3 vom Nutzer abschließend genehmigt, einschließlich Zeitraumfilter und Ergebnisformel. Manuelle Ausgabenanlage, Auszahlungen/Restzahlung, Fehlbuchungsrücknahme, aktive und stornierte Lieferantenrefunds, Pflichtgründe/Audit, Schutzregeln, veraltete Version, Offline-Replay, Rollen/API403, Listenfilter, Zahlungsarten, Datum, I18n/Bedienung, Rechnungslinks und finale Aktionsbuttongestaltung bestanden gemäß Nutzerbefunden. Bewusst verbleibende Prüflücken: Seitenwechsel mangels Daten; archivierte Rechnungslinks. Tatsächlicher Antwortverlust nach Servercommit nicht manuell nachgestellt; Offline-Replay beweist diesen Sonderfall nicht. Bestehende automatisierte Absicherung getrennt behandeln. Letzte Verifikation unverändert: 543 Backendtests/1412 Frontendtests im vollen Implementierungslauf; spätere Aktionsdesignänderung mit 15 ExpensePage-Tests, TypeScript und Produktionsbuild, anschließende reine CSS-Größe/Position mit erfolgreichem Build, bekannte pako-Warnung. Keine neuen Tests bei dieser Dokumentationsfreigabe. Kein Commit durch Agenten. Nächster geplanter fachlicher Schritt: 10.4 wiederkehrende Kosten als Vorschläge, ohne automatische Buchung/Auszahlung; separate Beauftragung/Detailprüfung.

## Erweiterung10.4.3

Ausgaben verlinken nun Wiederkehrende Kosten. Gemeinsame Sperre verhindert neue Ausgabenwrites bei ungeklärtem Vorlagen-/Periodenvorgang, mit Rücklink zum offenen Vorgang. Bestehender ExpenseSubmissionService verwendet denselben Finanzkontext. Bedeutung von Auszahlung/Refund/Rücknahme unverändert. CREATED_FROM_RECURRING im Verlauf übersetzt. Siehe finance-10.4.3-acceptance.md; alte10.3-Abnahme bleibt getrennt erhalten.
