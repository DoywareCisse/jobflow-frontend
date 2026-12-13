# 09.3.4 – Integration der Auftragsannahme

Stand: 13. Dezember 2026. 09.3.1–09.3.3 sind vom Nutzer abgenommen. Dieser Integrationsabschluss wurde vom Nutzer am 13.12.2026 mit „alles läuft“ manuell abgenommen; Kapitel 09.3 ist abgeschlossen.

## Prüfmatrix

| Bereich | Automatisierter Nachweis |
| --- | --- |
| Navigation und Rollen | Echte Angular-App, Router, Guards und Interceptor; ADMIN/MANAGER erlaubt, übrige Rollen/anonymous abgewiesen |
| Formular | Neukunde/Bestandskunde, explizite Kundenauswahl, aktuelle Leistungen, Pflichtfelder, Stück/kg, Priorität und Zahlungswahl |
| Vorschau | BigInt-Rundung, Grenzen, NORMAL/EXPRESS und unverbindlicher Termin |
| Bestätigung | Ein atomarer POST, nur erforderliche Felder, keine getrennten Kunden-/Konto-/Rechnungswrites, Doppelklicks gesperrt |
| Neuer Integrationstest | Bestandskunde mit EXPRESS, vollständiger Zahlung, serverseitigem Termin und Rechnungssummen |
| Neuer Integrationstest | Ungewisses Ergebnis, Navigation abbrechen/bestätigen, Rückkehr ohne automatische Anfrage, byte-identischer Body und gleicher UUID bei expliziter Wiederholung |
| Neuer Integrationstest | Laufende Anfrage wird bei Logout abgebrochen; neue Anmeldung zeigt keine alten Kunden-/Review-/Ergebnisdaten |
| Fehler/Sicherheit | 401 beendet Sitzung, 403 erhält Anmeldung, bekannte Konflikte erlauben Korrektur; frühere Ungewissheit bleibt erhalten |
| Antwort | Zuordnung zu Kunde/Mitarbeiter/Auftrag, Rechnungs- und Summenkonsistenz, Serverpreisänderung, Nullrechnung, keine falsche Erfolgsmeldung |
| Backend | Bestehende PostgreSQL-Tests prüfen Atomarität, Rollback, Idempotenz, konkurrierende Schlüssel/Telefonreservierungen, aktuelle Mitarbeiterberechtigung und Lock-Timeout |

Die Angular-Integration simuliert den HTTP-Transport. Sie ist kein Browser-gegen-Live-Backend-End-to-End-Nachweis. Backend-Integration prüft echte Datenbanktransaktionen auf dedizierten Testdatenbanken. Keine Produktions-/normale Datenbank für solche Tests verwenden.

## Kurze abschließende manuelle Abnahme

Nur synthetische Daten verwenden. Der Bestätigungsbutton speichert tatsächlich.

1. Als ADMIN oder MANAGER über das Menü aufnehmen: neuen Testkunden, Stück- oder kg-Leistung, NORMAL und unbezahlt. Prüfansicht kontrollieren und einmal bestätigen. IDs, Rechnungsnummer, tatsächlichen Termin und Restbetrag prüfen.
2. Neue Aufnahme mit demselben Bestandskunden, EXPRESS und vollständig bezahlt. Prüfen: Kunde/Konto wiederverwendet, Zuschlag stimmt, Rest null. Zu Dashboard und zurück wechseln: keine erneute Speicherung.
3. Entwurf verlassen abbrechen/bestätigen; Logout darf nie blockiert werden. Nach neuer Anmeldung keine alten Kundendaten. Mit EMPLOYEE/ACCOUNTING kein Menü und kein Zugriff auf die Intake-Route.

Unsichere Speicherergebnisse nicht durch neue Aufnahme umgehen. Nur denselben Vorgang bewusst wiederholen. Reload/Logout verwerfen den lokalen Memory-only-Zustand; eine abgebrochene Anfrage beweist keinen Rollback. Nach Zustandsverlust zuerst serverseitig klären.

## Abgrenzung

Die 13 vorbereiteten Zusatzillustrationen sind nicht registriert und gehören nicht zum Integrationsabschluss. Bestehende 34 Motive und Zuordnungen bleiben erhalten. Rechnungsdetails/PDF, spätere Auftragsstatus-/Zahlungsverwaltung und Kundenportal gehören zu ihren eigenen folgenden Schritten.

## Ausgeführte Abschlussprüfungen

Frontend: Baseline 974, abschließend 977 erfolgreiche Tests in 37 Dateien; beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Backend: Maven clean test, 437 Tests in 33 Klassen, keine Fehler oder übersprungenen Tests. Keine normale Datenbank, kein zusätzlicher Live-Browsertest, kein Staging/Commit. Abschließende Nutzerabnahme am 13.12.2026 erfolgt (Nutzerbericht); kein zusätzlicher Live-Nachweis durch den Agenten.
