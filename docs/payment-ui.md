# 09.5.3 – Zahlungen und Zahlungsjournal auf Rechnungsdetails

Aktueller Gesamtauftrag15.12.2026: Rücknahme-/Erstattungs-/Storno-UI, Auftrags-/Kunden-/Katalog-/Archivverwaltung und Kundenportal sind ergänzt; bekannte Rollen- und Finanzregeln bleiben erhalten. Sitzungssperre nach5 Minuten mit Warnung ist bestätigt, Nachrichten bleiben manuelle Geräteentwürfe. Frühere Angaben zum damals noch offenen nächsten Einzelschritt sind historische Nachweise. Gesamtfreigabe noch offen. Siehe [Gesamtumsetzung und Abnahme](app-completion.md).

Abnahmeupdate15.12.2026: Nutzer bestätigt korrekte Funktion und genehmigt09.5.3 im implementierten Zahlungs-/Journalumfang. Keine zusätzlichen Tests bei dieser Markdown-Pflege; letzte tatsächliche Nachweise in context.md. Keine neue agentenseitige Live-/Geldtransfer-/Druckprüfung. Rücknahme-/Erstattungsbedienung bleibt der vorgeschlagene nächste Schritt09.5.4; kein automatischer Commit.

Stand: 15.12.2026. Implementiert, automatisch geprüft und am15.12.2026 vom Nutzer manuell abgenommen und genehmigt. Die Backend-/Postman-Abnahme09.5.2 bleibt genehmigt. Backendvertrag, Tabellen und Migrationen sind in diesem Schritt unverändert.

## Bedienung

Als ADMIN oder MANAGER über „Rechnungen“ eine aktuelle Rechnung öffnen. Bei nicht stornierter Rechnung mit offenem Rest und Zahlungsversion erscheint „Zahlungen“. Teilbetrag eingeben oder „Gesamten Rest übernehmen“, ausdrücklich Bargeld/Orange Money/Wave wählen und optional echte Transaktionsreferenz eintragen. Komma oder Punkt und maximal zwei Nachkommastellen, ohne Tausendertrennzeichen. Erfasst wird tatsächlich außerhalb der App erhaltenes Geld; JobFlow führt keinen Provider-Geldeinzug aus.

„Zahlung erfassen“ öffnet eine Bestätigung mit Rechnung, Betrag und Zahlungsart. Erwartete Summe, bezahlter Betrag, Rechnungsrevision und Zahlungsversion werden automatisch aus der angezeigten Rechnung übernommen, nicht von Hand eingetragen. Abbruch sendet nichts. Nach Erfolg und frischem Rechnungslesen öffnet sich das Journal auf der letzten Seite. Erst „Weitere Zahlung vorbereiten“ bzw. „Ergebnis schließen“ gibt einen neuen Befehl frei. Vollständig bezahlte/stornierte Rechnungen bleiben hinsichtlich neuer Eingänge gesperrt; Journal bleibt lesbar.

Journal wird anfangs nur über „Zahlungsjournal anzeigen“ geladen, zehn Einträge pro Seite, ID aufsteigend. Es zeigt Zahlungsart, Art/Betrag, tatsächlichen Erfasser und Zeit in Gerätezeit (DD.MM.YYYY HH:mm), Originalbezug sowie Grund/Referenz. Negative Wirkung durch Minuszeichen bei Rücknahme/Erstattung. „Nicht erfasst“ kennzeichnet unbekannte alte Methoden; „Bestandsübernahme“ zeigt die Übernahmezeit, keinen erfundenen historischen Zahlungszeitpunkt. Keine Rücknahme-/Erstattungsbuttons in09.5.3; diese Bedienung folgt separat.

## Zustände und Sicherheit

- Reactive Form, Signals für Anzeige und RxJS für Requests; bestehende AuthService/ACCESS_POLICY/roleGuard bleiben maßgeblich. Backend erzwingt die Rollen zusätzlich.
- Geldprüfung mit BigInt-Cents, keine gerundete Float-Summenrechnung. Alle Beträge positiv, bis zum aktuellen offenen Rest und maximal9999999999.99.
- Eine echte UUID und serialisierter, eingefrorener Körper je bestätigtem Befehl. Genau ein laufender/ungeklärter Befehl der nachträglichen Zahlungserfassung pro Sitzung im Root-Service, nicht beliebig viele routebezogene Anfragen.
- Session-Identität und -Version begrenzen Körper/Schlüssel/Ergebnis. In-memory-Erhalt über Router-/Komponentenwechsel, ohne URL/Logs/localStorage/sessionStorage. Andere Rechnung zeigt einen Rücklink zum betroffenen Vorgang. Logout/Rechte-/Identitätswechsel versteckt/entfernt alte Daten und cancelt Requests; Cancellation beweist kein Backend-Rollback.
- Auf Rechnungsdetailseiten während ungeklärtem Zahlungsbefehl: keine weitere nachträgliche Zahlung, Statusmutation oder Kundenweitergabe/PDF. Die eigenständige bestehende Auftragsannahme ist in diesem Schritt unverändert. Bei ungeklärter Statusmutation keine Zahlungseingabe. Nicht gesendete, geänderte Formularwerte erhalten eine Verwerfen-Bestätigung beim Routewechsel.
- Erfolgsbeleg wird auf Rechnung, Auftrag, Betrag/Methode/Referenz, tatsächliche Account-ID und bestätigten Rechnungs-/Zahlungsstand geprüft. Rechnungsersteller und Zahlungserfasser sind verschiedene Identitäten.
- Nach Beleg immer frischer GET der Rechnung. Älterer Zahlungs-/Revisionsstand oder widersprüchlicher Saldo ist keine erfolgreiche Verifikation. Spätere legitime Gegenbuchungen dürfen bereits enthalten sein; der Beleg bestätigt den ursprünglichen Befehl, nicht einen ewigen Saldo.
- Verifizierte Zahlungsdaten canceln überlappende alte Detail-Reads; bereits beobachtete höhere finanzielle Versionen bleiben erhalten. So überschreibt ein verspäteter Read keine neueren Beträge.
- Bekannte Ablehnung: aktuellen Stand laden, keine Erfolgsmeldung; erst danach bewusst neue Zahlung vorbereiten. Scheitert das Lesen, bleibt die bekannte Ablehnung erhalten.
- Transport-/Serverfehler, ungültige Antwort oder unklarer vorheriger Versuch: keine automatische Wiederholung, kein neuer Befehl. „Denselben Zahlungsauftrag erneut prüfen“ verwendet unverändert denselben Körper und Schlüssel. Verändertes Nettobezahlt allein ordnet keine Zahlung eindeutig dem Befehl zu.
- Ist der Beleg bereits bestätigt und nur der frische GET fehlgeschlagen, erfolgt ausschließlich erneutes Lesen, kein neuer POST.
- Alte PDFs/Kundenweitergabe werden beim Zahlungsbeginn ausgeblendet/zerstört. Danach neue PDF nur aus dem frischen Rechnungsstand. PDF-Generator und Kleinformate bleiben unverändert.
- Vor Browser-Neuladen/Schließen wird bei ungeklärtem Vorgang eine native Warnung angefordert. Browserdialog und endgültige Entscheidung hängen vom Browser ab. Tatsächliches Reload/Logout beendet den In-memory-Erhalt; keine persistente oder sitzungsübergreifende Wiederaufnahme versprochen.

## Manuelle Abnahme mit synthetischen Daten

1. ADMIN/MANAGER anmelden, eine andere geeignete unbezahlte Testrechnung öffnen (Beispiel1000 FCFA). Erscheinen Betrag, Restübernahme, drei Methoden und Journalknopf? Kein Rücknahme-/Refundknopf wird erwartet.
2. Betrag300 mit CASH wählen. Bestätigung zunächst abbrechen: keine Zahlung. Erneut bestätigen: danach bezahlt300, Rest700 und eine PAYMENT-Buchung mit echtem Erfasser. Keine Providerüberweisung erwarten.
3. „Weitere Zahlung vorbereiten“, gesamten Rest700 übernehmen, WAVE wählen und bestätigen. Danach bezahlt1000, Rest0, bezahlt-Status und zwei Einzelbuchungen mit ihren Methoden. Kein weiterer Eingang möglich.
4. Auf separater offener Testrechnung0, negative, zu große Beträge und mehr als zwei Nachkommastellen testen. Ohne gültige Eingabe/Methode darf keine Bestätigung/Schreibanfrage entstehen. Doppelaktion darf keine zweite Buchung erzeugen.
5. Vor einer Teilzahlung PDF erstellen. Während Zahlung/Klärung keine alte PDF-Datei oder Weitergabe verwenden können. Nach Verifikation neue PDF erstellen: frische Bezahlt-/Restbeträge; Rechnungsliste beim Zurückkehren ebenfalls frisch.
6. Journal ausdrücklich öffnen/aktualisieren, Leer-/Fehlerzustand und bei vorhandenen mehr als zehn synthetischen Buchungen Pagination prüfen. Bestandsübernahmen/unbekannte Methoden nicht mit neuen Bargeldzahlungen verwechseln.
7. Zwei angemeldete Browsersitzungen auf derselben Testrechnung: In Sitzung B eine Zahlung buchen, während A noch den alten Stand anzeigt. A bestätigt eine Zahlung → Konflikt statt unbemerkter Zahlung gegen geänderten Stand. „Aktuelle Rechnung laden“, Ablehnung bleibt sichtbar; erst neu vorbereiten/nochmals bestätigen. Jede neue Buchung nur bei tatsächlich beabsichtigtem Test-Geldeingang.
8. Optional Netzwerkfehler mit Browser-Entwicklerwerkzeugen simulieren: Seite geladen lassen, offline schalten und auf einer Testrechnung eine Zahlung bestätigen. Ergebnis muss unklar bleiben. Innerhalb der App auf andere Rechnung wechseln: Vorgang bleibt erhalten und verlinkt, kein weiterer Zahlungseingang. Online schalten, zurück und denselben Auftrag bewusst prüfen: gleicher Befehl, höchstens eine Buchung. Während dieses Tests nicht tatsächlich neu laden; ein Reload verwirft den Sitzungsspeicher.
9. Logout/Rechtewechsel bei ungeklärtem Vorgang: alte Daten/Schlüssel verschwinden, Logout wird nicht blockiert. Nach neuem Login echten Rechnungs-/Journalstand lesen, bevor eine weitere Zahlung erwogen wird. Keine automatische Wiederaufnahme oder Wiederholung.
10. EMPLOYEE/ACCOUNTING/CUSTOMER erhalten über bestehende Navigation/Route keinen Zugriff auf diese UI. Backend-ACLs aus09.5.2 gelten unverändert.

## Automatische Nachweise

Ausgangsprüfung1105 bestehende Tests erfolgreich. Vier neue Testdateien decken Verträge/BigInt-Parsing, Root-Befehlszustände, DOM/Journal und integrierte Rechnungs-/PDF-/Navigationsabläufe ab. Darunter bekannte Ablehnung mit fehlgeschlagenem GET, unklarer Replay, kein neuer POST nach bestätigtem Beleg, ABA/monotone Versionen, parallele Route-/Verifikationsreads, Session-/Rollen-/Komponentenwechsel und PDF-Invalidierung. HTTP, PDF-Erstellung und Viewer sind in diesen App-Tests Testdoubles; keine neue Live-End-to-End-, reale Geldfluss-, Druck- oder Kanalzustellungsprüfung. Finaler Nachweis:1205/1205 Tests in44 Dateien,100 neue Fälle; beide TypeScript-Prüfungen und Produktionsbuild erfolgreich. Bekannte lazy-pako-CommonJS-Warnung bleibt. Backend479 aus09.5.2 unverändert, nicht erneut ausgeführt.

Die ursprünglichen echten PDF-Formatprüfungen aus09.5.2 bestehen als frühere Nachweise weiter; dieser Schritt ändert den PDF-Renderer nicht. Nach manueller Freigabe Abnahmestand pflegen und scoped Git-Befehle liefern. Kein automatischer Commit, Zusatzillustrationen bleiben separat.


## Neue Rechnungsdetail-Gestaltung

Kundendaten und Zahlungsübersicht getrennt, Rest hervorgehoben, Katalogtabelle, Fortschrittskarte, separate Zahlungen und Belegausgabe. Weitere Aktionen bündelt Storno/Zugangssperre mit unveränderten Bestätigungen. Zahlung erfassen in der Zusammenfassung scrollt/fokussiert nur; echte Buchung bleibt im bestätigten Zahlungsformular. PDF und digitale Entwürfe bleiben während ungeklärter Änderungen gesperrt, Fertigmeldung nur bei bestätigtem COMPLETED und erlaubter Rolle. Papier ist weiterhin bewusst gewählter Fallback. Manuell Desktop/Mobil, Statuswechsel, Teilzahlung/Korrektur, Journal und PDF nach frischer Verifikation prüfen; aktuelle automatische Nachweise in context.md. Optische Abnahme offen.

## Order/invoice localization – 2026-12-16

FR/EN/DE now cover internal order/invoice lists/details, order correction/status/cancellation, payment entry/journal/reversal/refund and receipt delivery. Complete local confirmations and known errors translate at render boundaries; stored business data, raw enums, calculations and frozen writes are preserved. Lazy document catalogs load before guarded routes. Customer drafts/subjects and small PDFs/print use the selected language; PDF operations capture language and stale-language files/results are discarded, with no automatic regeneration or sending. Shared receipt host has its own language tag. Catalogue refresh is an accessible icon matching the list actions. Wolof remains French fallback;897 keys are awaiting review. Verified1330 tests/49 files, both TypeScript projects, production build and six in-memory multi-page receipt checks across FR/EN/DE and80mm/A6; only existing pako warning. Manual acceptance pending; backend unchanged. Remaining portal/archive wording is a subsequent slice.
