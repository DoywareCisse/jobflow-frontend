# 09.4.6 – Rechnungsfunktionen: Integrationsabschluss

Abnahmeupdate15.12.2026: Nutzer bestätigt korrekte Funktion und genehmigt09.5.3 im implementierten Zahlungs-/Journalumfang. Keine zusätzlichen Tests bei dieser Markdown-Pflege; letzte tatsächliche Nachweise in context.md. Keine neue agentenseitige Live-/Geldtransfer-/Druckprüfung. Rücknahme-/Erstattungsbedienung bleibt der vorgeschlagene nächste Schritt09.5.4; kein automatischer Commit.

## 09.5.3 – Zahlungserfassung und frische Kundenbelege

ADMIN/MANAGER können auf Rechnungsdetails Teil-/Restzahlungen mit ausdrücklicher Methode und Bestätigung erfassen sowie das Journal aufklappen. Ein sitzungsgebundener Befehl hält Körper/UUID bei Routewechsel; keine automatische Schreibwiederholung. Zahlungsergebnis wird anhand des Befehlsbelegs und eines frischen Invoice-GET geprüft. Kundenweitergabe/PDF und Statusmutation sind bei ungeklärter Zahlung gesperrt; alte PDF-URLs werden bei Ausblenden zerstört und neue PDFs erhalten die frischen Beträge. Ein späterer veralteter Detail-Read darf keinen bereits beobachteten höheren Zahlungs-/Revisionsstand überschreiben. Die bestehenden PDF-Formate und Generatorgestaltung ändern sich nicht.

Neue integrierte UI-Tests verwenden HTTP/PDF/Viewer-Testdoubles, keine echte Zustellung oder Live-Backend-Prüfung. Tatsächliche Testzahlen in context.md. Manuelle09.5.3-Abnahme am15.12.2026 vom Nutzer bestätigt; siehe [payment-ui.md](payment-ui.md). Rücknahme-/Erstattungsbedienung folgt separat; frühere09.5.2-Abnahme bleibt gültig.


Abnahmeupdate14.12.2026: Nutzer hat09.5.2 nach begleiteter Postman-Prüfung genehmigt. Ältere offene Abnahmenotizen sind historische Zwischenstände. Letzter Teststand in context.md; keine neuen Tests, keine agentenseitigen Geldbewegungen und kein automatischer Commit. Frontend-Zahlungsbedienung folgt separat.

## 09.5.2 – Kompatibilität mit Preisreduzierungen

Backend-Zahlungsjournal und atomare Preisreduzierung/Rückzahlung implementiert; manuelle Backend-Abnahme am14.12.2026 vom Nutzer genehmigt. Die bestehende Rechnungsanzeige akzeptiert optional amountReduction/paymentVersion und prüft subtotal+surcharge-amountReduction=amountTotal. Alte Belege ohne Zusatzfelder bleiben kompatibel. Detail, Kundentext und tatsächlicher PDF-Renderer zeigen die Reduzierung. Noch keine neuen Zahlungsformulare oder Journalansicht im Frontend.

Frontend1105 Tests/40 Dateien, beide TypeScript-Prüfungen und Build erfolgreich; bekannte lazy-pako-Warnung bleibt. Tatsächlicher Renderer erzeugte synthetische 80mm/A6-PDFs mit Preisreduzierung; beide einseitig, visuell als Poppler-Bilder und mit pypdf (Breite, Reduzierung und Endbeträge) geprüft. Minusdarstellung und Rundungsreserve für Bon-Seitenumbruch korrigiert. Keine reale Nachricht oder physischer Druck. Aktueller gemeinsamer Stand in context.md, [Backend-Abnahme](../../../jobflow-management-api/jobflow/docs/payment-acceptance.md).


Stand: 14. Dezember 2026. 09.4.1–09.4.5 wurden vom Nutzer im implementierten Umfang abgenommen. Dieser abschließende Integrationsnachweis ist separat abzunehmen; keine neue Produktfunktion.

## Abgedeckter Ablauf

1. ADMIN/MANAGER meldet sich an und bestätigt eine vollständig geprüfte Aufnahme. Genau ein atomarer Assignment-POST, keine zusätzlichen Kunden-/Konto-/Rechnungs-POSTs.
2. Erfolgslink öffnet frische Rechnungsdaten. Zahlung und Auftragsstatus getrennt; Termin vom Backend, deutsche Datums-/Zeitformatierung.
3. Status wird ausdrücklich bestätigt: Offen -> In Bearbeitung -> Fertig. Jede Mutation verwendet die Auftrags-ID, minimalen status-Body und frische GET-Verifikation. Keine Nachricht während laufender/ungewisser Mutation.
4. Fertigmeldung enthält abholbereit, Rechnungsnummer, Leistungen, Beträge und gespeicherten Mitarbeiternamen. Kein Angebot für unfertige, abgeholte oder stornierte Aufträge. Digitale Entwürfe sind keine bestätigte Zustellung.
5. PDF ausdrücklich im 80-mm-Format erstellen; zu A6 wechseln invalidiert alte Datei/Blob-URL. Neu erstellen, erst danach teilen/herunterladen. Beide sind kleine Formate, kein A4. Native Dateifreigabe prüft canShare, sonst Download/selbst anhängen.
6. Papier erst bei „Digital nicht möglich“: dieselbe Datei im PDF-Viewer öffnen und dort auf geeignetem Papier mit100% drucken. Im Test sind Viewer/Dateierzeugung mock-basiert, keine echten Druck-/Sendeschritte.
7. Abgeholt bestätigen. Zahlung/Rest bleiben unverändert, Fertigmeldung und alter PDF-Link verschwinden. Liste zeigt frischen Abholstatus; Logout/neue Sitzung bietet keine alten Dateien.

## Weitere bestehende Nachweise

- Rollen-, anonyme und Eigentümerprüfungen; Backend-Kundenleserechte unverändert, interne neue UI nur ADMIN/MANAGER.
- Paginierung/Seitenrückkehr, ungültige IDs/Seiten, leere Listen und Serverfehler.
- Reaktive Routen, Abbruch und Antwortzuordnung bei schnellen ID-/Sitzungswechseln; Logout ohne Guard-Falle.
- Geprüfte Beträge/Zeilen und Teil-/Null-/Stornorechnungen. Abholung ist keine Zahlung.
- Mo–Sa-Fristberechnung ohne Sonntag/Feiertagskalender; Annahmetag nicht mitzählen, Alttermine erhalten.
- Echte Datenbanktests für Atomarität/Idempotenz/Normalisierung, Autorisierung, aktuelle Mitarbeiterdaten, Locks/Rollbacks/Parallelität. Keine normale Datenbank als Testdatenbank.
- PDF-Renderer separat tatsächlich ausgeführt: kurze/mehrseitige Dokumente in80mm/A6, Text/Ränder/Seitenzähler/Summenpositionen und visuelle Darstellung geprüft. Die Angular-App-Tests ersetzen diesen Renderer durch einen Testdouble und simulieren HTTP; kein gemeinsamer Live-Browser-Backend-End-to-End-Nachweis.

## Kurze abschließende Nutzerabnahme

Bereits abgenommene Testdaten nutzen; nur wenn nötig eine synthetische Neuaufnahme anlegen (schreibt echte Testdaten).

1. Rechnungen -> vorhandene Testrechnung -> Details: Nummer, Termin, Mitarbeitername, Leistungen und Zahlungsbeträge vergleichen. Zur Liste zurückkehren; Seite bleibt erhalten.
2. Auf geeignetem Testauftrag Fertig- und Abholablauf kontrollieren, Bestätigung einmal abbrechen. Zahlungsstand bleibt unverändert; Fertigmeldung nur bei Fertig. Statusänderungen sind tatsächliche Mutationen und schränken weitere Inhaltskorrekturen wie bisher ein.
3. Beide PDF-Formate erstellen und ansehen; Formatwechsel verwirft die vorige Datei. Papier-/Geräteteilen-Dialog nur öffnen, tatsächlichen Versand/Druck für reine UI-Abnahme abbrechen. Reales Drucker-/Ziel-App-Verhalten gesondert vor Ort prüfen.
4. Logout/neue Anmeldung: keine alten Rechnungs-/PDF-Daten. Memory-only-Login und fehlende automatische Zustellbestätigung bleiben vereinbart.

## Abgrenzung

Keine neue Zahlungserfassung, Suche, Sortiersteuerung, Stornobedienung, automatische Providerbenachrichtigung, Kundenportal oder Registrierung der13 vorbereiteten Zusatzillustrationen. Hardware-Unterstützung kleiner Papierformate bleibt modell-/treiberabhängig. Nach Nutzerabnahme Kapitel09.4 im vereinbarten Umfang schließen; nächste Zahlungsverwaltung separat vereinbaren.

## Ausgeführte Abschlussprüfungen

Frontend Baseline1096, abschließend1098/1098 in40 Dateien, beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Backend Maven clean test445/445 in34 Klassen, keine Fehler/Skips. Bestehende vier tatsächliche Muster-/Stress-PDFs erneut auf Text/Ränder/Seiten/Summen geprüft. Keine Produkt-/API-/Layoutänderung, zusätzliche Live-API-/Browserprüfung, normale Datenbankmutation, echte Nachricht/Druckaktion oder Commit. Abschlussbestätigung09.4.6 offen, frühere Einzelabnahmen gelten weiter.

Abschlussfreigabe14.12.2026: Nutzer hat den erfolgreichen Prüfbericht09.4.6 bestätigt; Kapitel09.4 im vereinbarten Umfang abgeschlossen. Ältere offene Abschlussnotizen sind historisch. Keine neuen Tests oder zusätzlichen realen Versand-/Drucknachweise. Nach Nutzer-Commit Zahlungsanforderungen/Backend-Vertrag als09.5.1 separat abstimmen.
