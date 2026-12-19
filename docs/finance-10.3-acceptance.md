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
