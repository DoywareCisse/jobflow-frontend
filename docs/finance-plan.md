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
