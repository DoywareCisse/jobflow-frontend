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
