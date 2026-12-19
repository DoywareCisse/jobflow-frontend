# Manuelle Gesamtabnahme der App

Abschluss: 18.12.2026. Fachliche App-Abnahme laut Nutzer bestanden (Blöcke 1–9). Physischer Ausdruck nicht geprüft; vollständige Wolofübersetzung und Finanzmodul nicht Teil der abgeschlossenen Funktionsabnahme. Automatisierte Tests ersetzen keine manuelle Abnahme.

Reihenfolge: Mitarbeiterrechte prüfen, anschließend den vollständigen Arbeitsablauf abnehmen. Danach Anforderungen und Umsetzung des Finanzmoduls festlegen. Wolof ist bis dahin pausiert. Es wird noch kein Finanzmodul als vorhanden oder abgenommen bezeichnet.

## Vorbereitung

- Frontend mit der aktuellen Fassung öffnen. Für die hier geänderten Belegrechte genügt die neue Frontend-Fassung; Backend-Rollenregeln der vorherigen Korrektur müssen bereits laufen.
- Persönliche Testkonten für ADMIN, MANAGER und EMPLOYEE bereithalten. ACCOUNTING und zwei getrennte Kundenkonten später ebenfalls prüfen, soweit diese Rollen verwendet werden.
- Testdaten eindeutig mit `ABNAHME` kennzeichnen. Für Telefonnummern eigene kontrollierte Testnummern verwenden. Keine echten Kunden anschreiben und keine realen Geldbewegungen auslösen.
- Einträge unter **Tatsächlich / Ergebnis** mit Beobachtung und `Bestanden`, `Fehler` oder `Nicht geprüft` ergänzen. Bei Fehlern Rolle, Seite und Schritte notieren; Zugangsdaten und Tokens gehören nicht ins Protokoll.
- Bei einer unklaren Buchung keine neue Zahlung anlegen. Erst den gespeicherten Zustand prüfen beziehungsweise den bestehenden eingefrorenen Befehl bewusst wiederholen.

## Rollen für diese Abnahme

| Rolle | Erlaubter Schwerpunkt | Nicht erlaubt |
|---|---|---|
| ADMIN | Verwaltung, Auftrags-/Zahlungsbearbeitung, Belege, Archivierung/Wiederherstellung und Kunden informieren | Eigene Archivierung bzw. Verlust des letzten nutzbaren Administrators |
| MANAGER | Auftragsannahme/-erstellung, bestehende Aufträge lesen; bisherige Kundenpflege, Zahlung, Belege und Kunden informieren; Telefonentscheidung nur mit gesondertem Recht | Bestehende Aufträge ändern/speichern, Status ändern, stornieren oder archivieren; ADMIN-Verwaltung und Wiederherstellung |
| EMPLOYEE | Bisher erlaubte Daten lesen, suchen und neu laden; Rechnungstext weitergeben und fertigen Auftrag als abholbereit mitteilen | Fachliche Änderungen, Telefonantrag/-entscheidung, Kassieren, Status-/Storno-/Archivaktionen, PDF-Erstellen/-Download/-Dateiteilen/Drucken |
| ACCOUNTING | Bisheriger lesender Auftrags-/Rechnungs-/Katalogzugang und bisherige Belegrechte | Zahlungen/Statusänderungen und ADMIN-Verwaltung; keine neue Finanzberechtigung durch dieses Vorhaben |
| CUSTOMER | Eigene Aufträge/Rechnungen/Belege und eigenes Profil mit Telefonänderungsantrag | Fremde Kundendaten, interne Verwaltung und Auftrags-/Zahlungsänderungen |

Abmelden, Sitzung sperren und normale Sitzungsaktivität bleiben möglich. Die Schaltfläche Aktualisieren lädt Daten neu und speichert keine fachliche Änderung. Kundeninformieren öffnet einen Entwurf auf dem Gerät; JobFlow sendet nicht automatisch.

## Block 1 – Mitarbeiter lesen und informieren

**Bestanden laut Nutzer am 17.12.2026.** Bestätigt: normaler Mitarbeiter kann nur lesen und Kunden informieren; PDF ist gesperrt. Kein eigener Browsernachweis durch den Agenten.

Für B1-04 zunächst einen bereits fertigen, nicht stornierten Testauftrag verwenden. Falls noch keiner existiert, mit ADMIN vorbereiten und anschließend EMPLOYEE anmelden.

| ID | Rolle / Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| B1-01 | EMPLOYEE anmelden und Kunden, Leistungen, Aufträge sowie Rechnungen öffnen | Erlaubte Listen/Details laden. Suche und Aktualisieren funktionieren. Keine Verwaltungs-/Anlageaktionen. | Bestanden – Nutzerabnahme 17.12.2026 |
| B1-02 | Ein Kundenprofil öffnen | Link heißt Öffnen. Profildaten sind nicht bearbeitbar. Kein Speichern, Telefonantrag, Freigeben oder Ablehnen. | Bestanden – Nutzerabnahme 17.12.2026 |
| B1-03 | Eine Rechnung öffnen | Rechnung ist lesbar. Keine Zahlung, Statusänderung, Stornierung, PDF-Funktion oder Papierbeleg-Funktion. | Bestanden – Nutzerabnahme 17.12.2026 |
| B1-04 | Rechnung des fertigen Testauftrags öffnen und Fertigmeldung vorbereiten | Abholbereite Nachricht mit Leistungen, Beträgen und Erfasser erscheint. Text kopieren und verfügbare Nachrichtenentwürfe sind nutzbar. Kein PDF-Anhang und keine automatische Versendung. | Bestanden – Nutzerabnahme 17.12.2026 |
| B1-05 | Rechnung eines offenen/in Bearbeitung befindlichen oder stornierten Auftrags öffnen | Rechnungsinformationen können gelesen/als Text vorbereitet werden. Keine Fertigmeldung und keine Statusänderung möglich. | Bestanden – Nutzerabnahme 17.12.2026 |
| B1-06 | Mit ADMIN dieselbe Rechnung öffnen | PDF-Erstellung und die bisherigen Verwaltungs-/Zahlungsaktionen sind entsprechend dem Rechnungszustand weiterhin vorhanden. | Bestanden – Nutzerabnahme 17.12.2026 |

## Rollen-Nachprüfung R-A vor Fortsetzung von Block 2

Nutzer präzisiert: MANAGER darf Aufträge aufnehmen und erstellen, bestehende Aufträge aber nicht ändern. ADMIN besitzt die administrativen Auftragsrechte. Für den gemeldeten ADMIN-Fall war der Auftragsstatus **Offen**. Beide Rollen an **derselben Auftrags-ID** prüfen, nicht an unterschiedlichen Zuständen. Backend neu starten, aktuelle Frontend-Fassung laden und je Rolle neu anmelden.

| ID | Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| R-A-01 | MANAGER nimmt einen neuen ABNAHME-Auftrag auf | Erstellung gelingt; der Auftrag ist anschließend lesbar. | Bestanden – Nutzerabnahme 17.12.2026 |
| R-A-02 | MANAGER öffnet diesen offenen Auftrag und dessen Rechnung | Keine Korrektur-/Speicher-, Status-, Storno- oder Archivaktion. Die bisherigen Lese-/Beleg-/Zahlungsrechte sind kein Recht zur Auftragsänderung. | Bestanden – Nutzerabnahme 17.12.2026 |
| R-A-03 | ADMIN öffnet dieselbe Auftrags-ID, klappt Auftrag korrigieren auf, ändert den Titel und bestätigt die Korrektur | Eingaben sind bearbeitbar, PUT/Speichern gelingt, frisch geladener Titel bleibt geändert. Kunde und ursprünglicher Erfasser bleiben erhalten. | Bestanden – Nutzerabnahme 17.12.2026 |
| R-A-04 | ADMIN setzt bei einem separaten offenen Testauftrag den Status, storniert und archiviert anschließend | Erlaubte Aktionen funktionieren, Auftrag/Rechnung werden konsistent behandelt. Fachliche Sperren und Finanz-/Journalregeln bleiben wirksam. | Offen |

Ein erledigter/abgeholter/stornierter Auftrag wird durch ADMIN-Berechtigung nicht automatisch wieder inhaltlich bearbeitbar. Diese bestehende fachliche Sperre ist nicht die Ursache des hier gemeldeten offenen Auftrags.

## Block 2 – Anmeldung und Kiosk

**Bestanden laut Nutzer am 17.12.2026.** ADMIN kann den offenen Auftrag ändern/speichern, MANAGER nur erstellen/lesen. Keine eigene Live-Browserprüfung durch den Agenten.

| ID | Rolle / Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| B2-01 | Ungültige Mitarbeiteranmeldung, anschließend gültige Anmeldung | Verständlicher Fehler; gültige Anmeldung öffnet den eigenen Rollenbereich. | Bestanden – Nutzerabnahme 17.12.2026 |
| B2-02 | Logo, Menüs und Abmelden bedienen; danach geschützte URL öffnen | Logo öffnet den passenden Startbereich. Nach Abmelden werden geschützte Inhalte nicht mehr angezeigt. | Bestanden – Nutzerabnahme 17.12.2026 |
| B2-03 | Nach Anmeldung fünf Minuten nicht bedienen | Warnung beginnt 30 Sekunden vor Ablauf. Ohne Fortsetzen folgt neutraler Logo-Ruhebildschirm ohne Kundendaten. | Bestanden – Nutzerabnahme 17.12.2026 |
| B2-04 | Warnung mit Weiterarbeiten bestätigen; später Jetzt sperren wählen | Fortsetzen erhält die aktive Sitzung. Bewusstes Sperren zeigt den Ruhebildschirm. Berührung führt zum Mitarbeiterlogin. | Bestanden – Nutzerabnahme 17.12.2026 |
| B2-05 | Mitarbeiterlogin und separaten Kundenlogin öffnen | Kundenzugang ist nur über den separaten Link erreichbar; keine Kundenauswahl auf dem Kiosk-Ruhebildschirm. | Bestanden – Nutzerabnahme 17.12.2026 |
| B2-06 | Seite neu laden, während man angemeldet ist | Erneute Anmeldung erforderlich, da Zugangsdaten/Tokens nicht im Browser gespeichert werden. Gewählte Sprache bleibt erhalten. | Bestanden – Nutzerabnahme 17.12.2026 |

## Block 3 – Mitarbeiter, Konten und Rollen

| ID | Rolle / Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| B3-01 | ADMIN legt einen ABNAHME-Mitarbeiter und anschließend dessen Konto an | Personenanlage und Kontoanlage sind getrennt. Validierung, Kandidatenauswahl und Rollenanzeige stimmen. | Bestanden – Nutzerabnahme 17.12.2026: Anlage, Anmeldung und reine Lese-/Informierrechte korrekt |
| B3-02 | ADMIN ändert Kontostatus und prüft die Anmeldung | Inaktives/gesperrtes Konto kann sich nicht anmelden. Reaktivierung ist nur bei zulässigem Eigentümerzustand möglich. | Bestanden – Nutzerabnahme 17.12.2026: BLOCKED/DISABLED sperren Anmeldung, ACTIVE stellt sie wieder her |
| B3-03 | Eigene Archivierung und Sperren/Archivieren des letzten nutzbaren ADMIN versuchen | Aktionen werden verhindert; mindestens ein nutzbarer Administrator bleibt bestehen. | Bestanden – Nutzerabnahme 17.12.2026: Selbstarchivierung und Sperren/Deaktivieren des letzten nutzbaren ADMIN verhindert |
| B3-04 | Telefon-Zusatzrecht für MANAGER erteilen/entziehen; für EMPLOYEE prüfen | Berechtigter MANAGER darf entscheiden; ohne Recht nicht. EMPLOYEE erhält kein neues Schreibrecht, auch kein effektives altes Zusatzrecht. | Bestanden – Nutzerabnahme 17.12.2026: MANAGER nur mit Zusatzrecht, Entzug sperrt, EMPLOYEE bleibt lesend |
| B3-05 | Verwaltungsrouten mit EMPLOYEE, MANAGER und ACCOUNTING direkt öffnen | Nicht erlaubte Funktionen/Daten werden auch über direkte URLs nicht zugänglich. | Bestanden – Nutzerabnahme 17.12.2026: gesperrte Aktionen weder sichtbar noch erreichbar; MANAGER-Auftragsannahme bleibt erlaubt |

## Block 4 – Leistungskatalog und Kunden

| ID | Rolle / Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| B4-01 | ADMIN legt ABNAHME Hemd mit Preis 500 f/Stück und ABNAHME Wäsche mit Preis 1.000 f/kg an | Werte/Einheiten und Illustrationen werden korrekt gespeichert und wieder angezeigt. | Bestanden – Nutzerabnahme 17.12.2026: beide Leistungen korrekt gespeichert |
| B4-02 | ADMIN ändert nur eine Bildzuordnung | Bild ändert sich; Name, Preis und bestehende Rechnungspositionen bleiben unverändert. | Bestanden – Nutzerabnahme 17.12.2026: nur Bild geändert, übrige Daten unverändert |
| B4-03 | Listen suchen, Seite wechseln und über das Symbol neu laden | Trefferzahl, Seitenzustand und Daten stimmen. Keine abgeschnittenen Telefon-/Betragsangaben. | Bestanden laut Nutzer, einschließlich nachträglich implementierter Leistungssuche und automatischer Kundensuche |
| B4-04 | ADMIN/MANAGER ändert ein Testkundenprofil | Frische Profildaten ändern sich; historische Rechnungsdaten bleiben erhalten. EMPLOYEE bleibt lesend. | Bestanden – Nutzer bestätigt Profiländerung/Persistenz als ADMIN/MANAGER, unveränderte historische Rechnungen und EMPLOYEE lesend |
| B4-05 | Telefonänderung beantragen, ablehnen und erneut zur Freigabe beantragen | Alte Nummer bleibt bis zur Freigabe gültig. ADMIN/berechtigter MANAGER entscheidet; Freigabe ändert Nummer und beendet alte Kundensitzungen. | Bestanden laut Nutzer: Telefonänderung/Freigabe und Login mit neuer Nummer nach Wartezeit erfolgreich |

## Block 5 – Auftragsannahme

| ID | Rolle / Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| B5-01 | Neuer Testkunde, unvollständige Pflichtfelder und ungültige Mengen | Validierung verhindert die Bestätigung und erklärt die betroffenen Felder. Keine teilweise angelegten Datensätze. | Bestanden laut Nutzer: Pflichtfelder/ungültige Mengen geprüft, keine Daten angelegt |
| B5-02 | Neuer Testkunde, 2 Stück ABNAHME Hemd und 1,5 kg ABNAHME Wäsche; NORMAL und zunächst unbezahlt | Vorschau: 2.500 f Gesamtbetrag und 2.500 f Rest. Prüfansicht enthält Kunden, Leistungen und Erfasser. Termin berücksichtigt drei folgende Arbeitstage Montag–Samstag. | Bestanden laut Nutzer:2500 f Gesamt/Rest,0 f bezahlt, Kunde/Leistungen/Erfasser/Termin korrekt; Entwurf offen |
| B5-03 | Zurück aus der Prüfansicht, Werte ändern und erneut prüfen; Sprache wechseln | Entwurf bleibt erhalten; Vorschau passt sich an. Es wird noch nichts gespeichert. | Bestanden laut Nutzer: Änderungen/Sprachwechsel erhalten Eingaben, Entwurf wieder2500 f und offen |
| B5-04 | Einmal bestätigen, während des Speicherns nochmals klicken | Genau ein gemeinsamer Vorgang aus Kunde, Konto, Auftrag und Rechnung. Keine doppelte Anlage. | Bestanden laut Nutzer: Kunde/Konto/Auftrag/Rechnung genau einmal, Beträge korrekt, unbezahlt |
| B5-05 | Weiteren Auftrag für denselben bestehenden Kunden anlegen | Bestehender Kunde und sein Konto werden wiederverwendet. | Bestanden laut Nutzer: Bestandskunde/Konto wiederverwendet, neuer Auftrag/Rechnung korrekt; Original unbezahlt |
| B5-06 | Separaten Testauftrag mit gleichen Positionen als EXPRESS prüfen | Zuschlag 50 %, Gesamtbetrag 3.750 f. Kein unbemerktes Umschalten der Priorität. | Bestanden laut Nutzer: EXPRESS erhalten,1250 f Zuschlag,3750 f Gesamt/Rest; Original unbezahlt |

## Block 6 – Zahlung und Rechnung

Die folgenden Beträge verwenden die noch unbezahlte NORMAL-Testrechnung über 2.500 f. Nur dokumentierte Testbuchungen ausführen, kein reales Geld bewegen.

| ID | Rolle / Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| B6-01 | ADMIN/MANAGER erfasst 600 f bar | Bezahlt 600 f, Rest 1.900 f; ein Journal-Eingang mit Zahlungsart und Erfasser. | Bestanden laut Nutzer:600 f CASH genau einmal,600 f bezahlt/1900 f Rest, Art/Erfasser/Zeitpunkt korrekt |
| B6-02 | Weitere 400 f per Wave erfassen | Bezahlt 1.000 f, Rest 1.500 f; zweite einzelne Journalbuchung. | Bestanden laut Nutzer:400 f WAVE korrekt,1000 f bezahlt/1500 f Rest, zwei getrennte Zahlungen |
| B6-03 | Die unberührte Wave-Testfehlbuchung vollständig zurücknehmen | Bezahlt wieder 600 f, Rest 1.900 f. Original bleibt im Journal, Rücknahme ist separat sichtbar. Kein tatsächlicher Geldrückfluss behauptet. | Bestanden laut Nutzer: Wave zurückgenommen,600 f bezahlt/1900 f Rest, Original/Rücknahme erhalten |
| B6-04 | Auf die Barzahlung 100 f tatsächliche Erstattung mit Grund erfassen | Gesamtbetrag 2.400 f, Preisreduzierung 100 f, Nettobezahlt 500 f, Rest weiterhin 1.900 f. Original und Erstattung bleiben nachvollziehbar. | Bestanden laut Nutzer:100 f Erstattung,2400 f Gesamt/500 f netto bezahlt/1900 f Rest, Original/Erstattung erhalten |
| B6-05 | Restbetrag 1.900 f per Orange Money erfassen | Bezahlt 2.400 f, Rest 0 f, bezahlt. Zahlungszeitpunkt DD.MM.YYYY HH:mm. | Bestanden laut Nutzer:1900 f Orange Money,2400 f bezahlt/0 f Rest/Bezahlt, Zeitpunkt/Journal korrekt |
| B6-06 | Nullbetrag, zu großen Betrag, fehlende Zahlungsart bzw. fehlenden Erstattungsgrund prüfen | Ungültige Buchung wird abgelehnt, ohne Änderung des Journals. | Bestanden laut Nutzer: ungültige Buchungen verhindert, Journal/Beträge unverändert |
| B6-07 | Zwei Ansichten derselben Testrechnung öffnen; in einer buchen und in der anderen mit altem Stand bestätigen | Veraltete Bestätigung wird abgewiesen. Aktuellen Stand laden und bewusst neu entscheiden; keine automatische Doppelbuchung. | Bestanden laut Nutzer: veraltete Zahlung abgelehnt,100 f bezahlt/400 f Rest, keine Doppelbuchung |

## Block 7 – Fortschritt, Storno und Belege

| ID | Rolle / Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| B7-01 | ADMIN setzt den Testauftrag von Offen über In Bearbeitung zu Abholbereit und Abgeholt | Nur ADMIN ändert den Auftragsstatus. Jeder Schritt wird bestätigt und frisch geprüft. Zahlungsstand ändert sich dadurch nicht. EMPLOYEE darf nur informieren, nicht den Fortschritt ändern. | Bestanden laut Nutzer: Statusänderungen korrekt,2400 f bezahlt/0 f Rest unverändert |
| B7-02 | Als ADMIN separaten offenen Testauftrag über 1.000 f mit 600 f bezahlt stornieren | Rest entfällt, bezahlt bleibt 600 f. Storniert mit Rest 0 ist keine vollständige Zahlung. Tatsächliche Erstattung wird separat dokumentiert. | Bestanden laut Nutzer: Auftrag/Rechnung storniert,600 f bezahlt/0 f Rest, keine automatische Erstattung |
| B7-03 | Bei stornierter Testrechnung 600 f tatsächlich erstattet erfassen | Nettobezahlt 0 f, Rest weiterhin 0 f. Neue Zahlung bleibt gesperrt. | Bestanden laut Nutzer:600 f Erstattung,0 f netto/Rest, storniert und neue Zahlungen gesperrt |
| B7-04 | Berechtigter Nutzer erstellt PDF als 80-mm-Bon und A6 | Kleine Formate, lesbare Leistungen/Mengen, Gesamt/bezahlt/Rest, Termin und Erfasser. Datum und f stimmen. | Bestanden laut Nutzer: beide Formate gut lesbar, Angaben/Beträge korrekt |
| B7-05 | PDF vorbereiten und danach Sprache oder Rechnungsstand ändern | Alte PDF wird nicht weiter angeboten. Neue PDF entsteht erst nach bewusstem erneutem Erstellen. | Bestanden laut Nutzer: alte PDF nach Sprach-/Datenwechsel entfernt, neue PDF200 f bezahlt/300 f Rest |
| B7-06 | Nachrichtentext bzw. PDF-Datei per verfügbarer Geräte-App teilen | Text und Datei sind klar getrennt. Geräte-Dialog/Entwurf öffnet sich. Abbrechen behauptet keinen Versand. Für die Abnahme nicht an echte Kunden senden. | Bestanden laut Nutzer: Text/PDF getrennt geteilt, Abbruch ohne Versandbehauptung |
| B7-07 | Als berechtigter Nutzer Papierersatz wählen und PDF zum Drucken öffnen | Papieroption erst bewusst gewählt. Im PDF-Programm sind Kleinformat und tatsächliche Größe prüfbar. EMPLOYEE hat keine solche Funktion. | App-Prüfung bestanden laut Nutzer: Papieroption/A6-Vorschau korrekt, EMPLOYEE gesperrt. Physischer Ausdruck NICHT geprüft. |

## Block 8 – Kundenbereich und Archiv

| ID | Rolle / Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| B8-01 | Kunde meldet sich separat mit eigener Nummer und gültiger Rechnungsnummer an | Nur eigene Aufträge/Rechnungen; keine internen Verwaltungsaktionen. | Bestanden laut Nutzer: nur eigene Aufträge/Rechnungen, keine internen Aktionen/Änderungsmöglichkeiten |
| B8-02 | Kunde versucht die Rechnungs-ID eines zweiten Testkunden | Kein fremder Inhalt oder Belegzugriff. Eigene Belege bleiben verfügbar. | Bestanden laut Nutzer: eigene Rechnungen zugänglich, fremde gesperrt, eigene PDF erstellbar |
| B8-03 | Kunde ändert eigenes Profil und stellt Telefonantrag | Nur eigene Daten. Telefonnummer wird erst nach erlaubter Freigabe geändert. | Bestanden laut Nutzer: Profil gespeichert, Rechnungen unverändert, Telefonantrag offen/alte Nummer gültig/keine Selbstfreigabe |
| B8-04 | ADMIN archiviert geeigneten Testdatensatz, liest Historie und stellt wieder her | Rollen-/fachliche Sperren greifen. Auftrag und Rechnung werden gemeinsam behandelt. Frisch geprüfter Zustand, nachvollziehbare Historie. | Bestanden – Nutzer genehmigt Archivierung/Historie/Wiederherstellung als korrekt |
| B8-05 | Kundenarchiv mit EMPLOYEE öffnen, anderen Archivtyp direkt aufrufen | Kundenhistorie lesbar, kein Wiederherstellen; keine fremden ADMIN-Archivtypen. | Bestanden laut Nutzer nach CUSTOMER-/EMPLOYEE-Klarstellung |
| B8-06 | Archiv über URL mit type=jobs öffnen, Historie auswählen, Sprache wechseln | Bereichsauswahl passt zu den Daten. Auswahl/Seite bleiben erhalten; keine unbeabsichtigte Wiederherstellung. | Bestanden laut Nutzer: Bereich/Auswahl/Historie erhalten, keine automatische Wiederherstellung |

## Block 9 – Sprache und Darstellung

| ID | Rolle / Handlung | Erwartetes Ergebnis | Tatsächlich / Ergebnis |
|---|---|---|---|
| B9-01 | FR, EN, DE auf zentralen Seiten wechseln und Seite neu öffnen | Texte passen zur Sprache, Wahl bleibt gespeichert, Datumsformat bleibt vereinbart, Geld mit kleinem f. Keine Geschäftsdatennamen automatisch übersetzt. | Bestanden laut Nutzer: FR/EN/DE korrekt, Sprache gespeichert, Datum/Währung korrekt |
| B9-02 | Wolof auswählen | Sichtbarer Hinweis und französischer Ersatz. Noch keine freigegebene Wolof-Übersetzung behauptet. | Bestanden laut Nutzer: Wolofhinweis/French-Fallback vollständig, Bedienung korrekt; keine fertige Wolofübersetzung |
| B9-03 | Schmalen Bildschirm und Tastaturbedienung prüfen | Menü, Suche, Sprachauswahl, Dialoge und Aktionen erreichbar. Tabellen bei Bedarf horizontal scrollbar; Fokus sichtbar und Texte lesbar. | Bestanden laut Nutzer: schmale Ansicht/Tastatur/Fokus/Dialog korrekt, Escape ohne Änderung |
| B9-04 | Sprache während Entwurf oder ungeklärtem Schreibvorgang wechseln | Keine verlorenen Eingaben und kein automatischer API-Schreibaufruf. Bestehender unbekannter Zustand bleibt gesperrt/prüfbar. | Bestanden laut Nutzer: Eingaben/ungeklärter Zustand bleiben erhalten, kein automatisches Speichern/Wiederholen |

## Abschluss

Fachliche App-Gesamtabnahme: **Bestanden laut Nutzer – Blöcke 1–9**, zuletzt B9-04 bestätigt. Keine agentenseitige Live-Prüfung behauptet.

- **Physischer Ausdruck: Nicht geprüft.** Papieroption und A6-Druckvorschau bestanden; tatsächlicher Druck separat nachholen.
- **Wolof:** Hinweis/französischer Ersatz bestanden; eigentliche Übersetzungen noch nicht freigegeben.
- **Letzte unklare Testanfrage:** Schutzverhalten bestanden, konkrete Auflösung nicht bestätigt. Wieder online nur vorhandene Anfrage mit identischem Schlüssel bewusst prüfen/identisch wiederholen, bevor neue Aufnahme erstellt wird.
- **Finanz:** nächster fachlicher Planungsschritt, noch keine Implementierung. Zahlungsjournal/Geldfluss, Einnahmen versus Gewinn, Ausgaben/Gehälter/fixe und unerwartete Kosten sowie Tages-/Wochen-/Monatsauswertung und Rechte festlegen.

Keine neuen Tests oder Commits bei diesem Dokumentationsabschluss. Letzter Prüfstand:1368 Frontendtests/52 Dateien, App-/Spec-TypeScript und Build erfolgreich; Backend zuletzt26 gezielte Lifecycletests, davor513 vollständige Tests erfolgreich.

## Historische Nachprüfungen und Fortschrittsnotizen

Frühere Offen-/Weiter-mit-Angaben unten dokumentieren den Verlauf und sind durch obigen Abschluss und die Ergebnistabelle überholt.

## Kundenlogin-Nachprüfung (17.12.2026)

Offen: Nutzer meldet Kundenlink führt zu /login. Initiale Root-Umleitung korrigiert; 1356 Frontend-Tests erfolgreich. In privatem Fenster /customer/login direkt öffnen und neu laden: Kundenformular muss bleiben. Mit lokaler Telefonnummer und gültiger zugehöriger Rechnungsnummer anmelden: /portal muss laden. Bei falschen Angaben im Kundenformular bleiben und verständlichen Fehler anzeigen. Frühere Block-2-Abnahme bleibt dokumentiert, diese neue Nachprüfung und Block 3 sind offen.


Kundenlogin-Nachprüfung laut Nutzer bestanden (17.12.2026): URL bleibt /customer/login, Anmeldung erfolgreich. Frühere Offen-Markierung dieser Nachprüfung damit überholt. Danach Login-Design vereinheitlicht und Mitarbeiterlink entfernt; neue optische Abnahme noch offen. Block 3 bleibt offen.


Kundenlogin-Design und Funktion laut Nutzer bestanden (17.12.2026), einschließlich entfernter Mitarbeiterverknüpfung. Frühere offene optische Abnahme damit erledigt. Block 3 beginnt mit B3-01 (ADMIN: Testmitarbeiter und danach Mitarbeiterkonto); Ergebnis noch offen. Keine neue Anwendungsausführung durch den Agenten.

B3-01 laut Nutzer bestanden (17.12.2026). B3-02 beginnt; bisherige Offen-Markierungen für B3-01 sind damit überholt. Übrige Block-3-Prüfungen bleiben offen.

B3-02 laut Nutzer bestanden (17.12.2026). B3-03 offen: eigene Mitarbeiter-/Kontoarchivierung muss scheitern; letzten nutzbaren ADMIN nur testen, wenn bereits genau einer vorhanden ist, sonst separat Nicht geprüft vermerken oder isolierte Testumgebung verwenden. Andere ADMINs nicht eigens zur Vorbereitung deaktivieren.

B3-03 laut Nutzer bestanden (17.12.2026), einschließlich letzten-ADMIN-Fall. B3-04 beginnt und bleibt offen: MANAGER-Telefonrecht erteilen/entziehen, je neu anmelden, EMPLOYEE bleibt lesend. Nur Testkunden/kontrollierte freie Nummern; Freigabe ändert Logintelefon und beendet alte Kundensitzungen.

B3-04 laut Nutzer bestanden (17.12.2026). B3-05 offen. Direkte volle URL-Navigation beendet die In-Memory-Sitzung; /login-Rückleitung prüft Authentifizierung, nicht allein die Rollenregel. Verwaltungsmenüs innerhalb bestehender Sitzung prüfen und gesonderte Routenschutztests für Rollenvergleich verwenden. Keine Rollenabnahme nur aus Reload/Loginrückleitung ableiten.

Block 3 vollständig laut Nutzer bestanden (17.12.2026), einschließlich B3-05. MANAGER darf weiterhin Aufträge aufnehmen, EMPLOYEE/ACCOUNTING erhalten dadurch keine Schreibrechte. Historische offene Block-3-Markierungen sind überholt. Weiter B4-01; Block 4 und Gesamtabnahme offen.

B4-01 bestanden laut Nutzer. Zusatz: bestätigtes Speichern führt zur Leistungsliste, manuelle Nachprüfung offen. B4-02 Bildzuordnung als nächster Schritt, noch offen. Beschreibung ist bei Anlage Pflichtfeld.

B4-02 und Rücknavigation nach Speichern laut Nutzer bestanden (17.12.2026). Frühere offene Rücknavigationsprüfung erledigt. Weiter B4-03 Suche/Seitenwechsel/Aktualisieren; Seitenwechsel bei unzureichenden Datensätzen als Nicht geprüft vermerken.

B4-03 vorhandene Funktionen laut Nutzer bestanden (18.12.2026); Leistungssuche fehlt und Kundensuche reagiert nur auf Enter/Lupe. Keine Live-Suche abgenommen. Verbesserungsbedarf offen. Weiter B4-04 Profiländerung ohne Telefonnummer; historische Rechnungen unverändert.

B4-04 ausdrücklich vom Nutzer bestanden. Weiter B4-05, noch offen. Fehlende Leistungssuche und Kundensuche per Enter/Lupe ausdrücklich weiterhin NICHT verbessert; als separate offene UX-Punkte erhalten.


18.12.2026: Leistungssuche (lokal Name/Beschreibung) und Kundensuche automatisch nach300ms implementiert, manuelle Nachprüfung offen. Historische Nicht-implementiert-Markierungen damit überholt. B4-05 nicht als bestanden übernehmen: Nutzer meldet beide Nummern scheitern, HTTP429. Nach15 Minuten ohne Versuche einmal neue freigegebene lokale Nummer + gültige Rechnung prüfen. Backend26 Lifecycletests inkl. erfolgreichem Login nach Telefonfreigabe bestanden; konkreter Livefall offen. Gesamtabnahme/Block5 noch offen.

Block4 vollständig laut Nutzer bestanden. Beide Suchverbesserungen ebenfalls manuell abgenommen. Frühere offene Such-/429-Login-Nachprüfungen erledigt. Weiter Block5, zunächst B5-01 Validierung ohne finale Anlage; noch offen.

B5-01 laut Nutzer bestanden. Block4 einschließlich Anmeldung nochmals bestätigt. Weiter B5-02 Vorschau; Entwurf für B5-03 behalten, finale Anlage erst B5-04. Noch offen.

B5-02 laut Nutzer bestanden. B5-03 offen: Hemdmenge2→3 (3000 f), zurück/erneut prüfen, Sprache über App wechseln ohne Reload; danach2 Hemden und2500 f wiederherstellen. Keine finale Anlage vor B5-04.

B5-03 laut Nutzer bestanden. B5-04 final bestätigen; zweite Bedienung während Speicherung darf keine doppelte Anlage verursachen. Genau ein Neukunde/Konto/Auftrag/Rechnung,2500 f unbezahlt prüfen. Bei unklarem Ergebnis gespeicherten Stand prüfen statt neu anlegen. B5-04 offen.

B5-04 laut Nutzer bestanden. Weiter B5-05 weiterer Auftrag für ausgewählten Bestandskunden ohne neues Kundenkonto; ursprüngliche2500-f-Rechnung für Block6 unbezahlt lassen. B5-05 offen.

B5-05 laut Nutzer bestanden. Weiter B5-06 separater EXPRESS-Entwurf:2500 f Basis +1250 f Zuschlag =3750 f. Ursprüngliche NORMAL-Rechnung unverändert unbezahlt lassen. B5-06/Block5 offen.

Block5 vollständig laut Nutzer bestanden. Weiter Block6/B6-01: ursprüngliche2500-f-NORMAL-Rechnung,600 f CASH-Testbuchung,600 f bezahlt/1900 f Rest/ein Journaleintrag. Keine reale Geldbewegung; bei unklarem Ergebnis erst prüfen. B6-01 offen.

B6-01 laut Nutzer bestanden. Weiter B6-02 zusätzliche400 f WAVE,1000 f bezahlt/1500 f Rest. Wave-Zahlungs-ID für B6-03 behalten, ursprüngliche Barzahlung unverändert. B6-02 offen.

B6-02 laut Nutzer bestanden. B6-03 nächste Prüfung: nur400-f-WAVE-Fehlbuchung vollständig zurücknehmen, Pflichtgrund, keine echte Erstattung. Original und separate REVERSAL bleiben sichtbar;600 f bezahlt/1900 f Rest. Noch offen.


B6-03 aktuell offen: Korrekturknöpfe deaktiviert gemeldet. Nach bestätigter B6-02 zuerst Weitere Zahlung vorbereiten wählen (nur Ergebnis bestätigen, keine Buchung), dann Wave400 f prüfen/zurücknehmen. Unklare Ergebnisse nicht als bestätigt behandeln. Keine neue Codeänderung.

B6-03 und deaktivierte-Knöpfe-Nachprüfung bestanden laut Nutzer. Weiter B6-04 nur simulierte100-f-CASH-Erstattung gegen originale600-f-Barzahlung, Pflichtgrund,2400 f Gesamt/100 f Preisreduzierung/500 f Nettobezahlt/1900 f Rest; noch offen.

B6-04 laut Nutzer bestanden. Weiter B6-05 Rest1900 f Orange Money als Testzahlung;2400 f bezahlt/0 f Rest/Bezahlt und Zahlungszeitpunkt DD.MM.YYYY HH:mm prüfen. B6-05 offen.

B6-05 laut Nutzer bestanden. B6-06 Zahlungsvalidierung auf separater unbezahlter Testrechnung (z.B.500 f aus B5-05), da Original bereits bezahlt. Null/Überbetrag/fehlende Zahlungsart/fehlender Erstattungsgrund dürfen Journal/Beträge nicht ändern. Journalbutton-Design laut Nutzer unübersichtlich; Verbesserungsvorschlag offen, keine UI-Änderung.

B6-06 bestanden laut Nutzer. Journaldesign danach genehmigt und umgesetzt: Tabelle vor Formular, Aktionsspalte/Symbole, Aktualisierungssymbol, rote Fehler-/gelbe Unklarheits-/grüne Erfolgsflächen. Ergebnis schließen ersetzt frühere weitere Zahlung vorbereiten, nur bestätigtes Ergebnis wird quittiert. Optische Nachabnahme offen; B6-07/Gesamtabnahme offen.


Journaldesign/Fehlermeldungen laut Nutzer bestanden. B6-07 offen: dieselbe unbezahlte500-f-Testrechnung in zwei separat angemeldeten Ansichten; B bereitet500 f vor, A bucht100 f, B sendet alten Stand ohne Reload. B muss abgewiesen werden; danach bewusst laden,100 f bezahlt/400 f Rest und nur eine neue100-f-Zahlung prüfen. Bei automatischer Aktualisierung ist Stale-Test nicht nachgewiesen. Vollbezahlte Originalrechnung unverändert lassen.

Block6 vollständig laut Nutzer bestanden. Weiter B7-01 ADMIN-Fortschritt am vollbezahlten Testauftrag, Beträge unverändert. Mittige App-Bestätigungsdialoge statt nativer Browserfenster als neue Designanforderung festgehalten; noch nicht umgesetzt. B7-01 offen.


18.12.2026: Genehmigte mittige App-Dialoge implementiert; frühere native Bestätigungen innerhalb der App ersetzt. Optisch prüfen: zentral, Hintergrund abgedunkelt, Aktion/Beträge lesbar, Abbrechen/Escape ohne Änderung, Fokus kehrt zurück; Archiv/Storno/Korrektur mit rotem Knopf. Browser-Tab-Schließen/Reload bleibt native Warnung. Anschließend B7-01 am vollbezahlten ursprünglichen Testauftrag (2400 f bezahlt/0 f Rest) als ADMIN; noch offen.1368 Frontendtests erfolgreich, kein eigener Live-Browsernachweis.

App-Dialogdesign und B7-01 laut Nutzer bestanden. B7-02 offen: separater offener1000-f-Auftrag,600 f CASH-Testzahlung, ADMIN-Storno;600 f bleibt bezahlt, Rest entfällt, keine automatische Erstattung. B7-03 erst danach.

B7-02 laut Nutzer bestanden. Weiter B7-03 auf derselben stornierten Rechnung:600 f CASH-Erstattung mit Pflichtgrund gegen Originalzahlung, als Test simuliert. Erwartet0 f nettobezahlt/0 f Rest, neue Zahlungen gesperrt, Original/Erstattung erhalten. B7-03 offen.

B7-03 laut Nutzer bestanden. Weiter B7-04 reguläre2400-f-Rechnung als80-mm-Kassenbon und A6 PDF erstellen, Leistungen/Mengen/Gesamt/bezahlt/Rest/Datum/Termin/Erfasser und Lesbarkeit prüfen. B7-04 offen.

B7-04 laut Nutzer bestanden. Weiter B7-05 Sprachwechsel und Rechnungsstandänderung: alte PDF-Angebote verschwinden bis explizites Neuerstellen. Für Datenänderung separate500-f-Rechnung ausB6-07 verwenden,100 f weitere CASH-Testzahlung→200 f bezahlt/300 f Rest. Externe Downloads bleiben externe alte Dateien. B7-05 offen.

B7-05 laut Nutzer bestanden. B7-06 Textentwurf/Teilen und PDF-Datei getrennt prüfen, Abbrechen ohne Zustellbehauptung. Fehlende Geräte-Apps/WebShare als nicht verfügbar vermerken; Download/manuelles Anhängen als Ersatz, kein echter Kundenversand. B7-06 offen.

B7-06 laut Nutzer bestanden. Weiter B7-07 bewusst Papierfallback wählen, kleines PDF zum Drucken öffnen,100% tatsächliche Größe/Seitengröße prüfen. Ohne passendes Druckerpapier echten Ausdruck als Nicht geprüft vermerken. EMPLOYEE bleibt ohne PDF/Drucken. B7-07 offen.

Block7 App-Prüfungen laut Nutzer bestanden, physischer Ausdruck ausdrücklich weiterhin Nicht geprüft. Weiter Block8/B8-01 Kundenlogin und ausschließlich eigene Inhalte; neue freigegebene lokale Telefonnummer und gültige eigene Rechnung nutzen. B8-01 offen.

B8-01 laut Nutzer bestanden. B8-02 offen: eigener/fremder/eigener Rechnungs-GET mit identischem CUSTOMER-Token und zwei kontrollierten Testkunden;403/404 fremd ohne Daten, eigene Rechnung weiterhin200. Volle Browsernavigation löscht Auth; bloße Loginrückleitung nicht als Eigentumsnachweis werten.

B8-02 laut Nutzer bestanden. Weiter B8-03 Kunde bearbeitet eigenes Profil und beantragt freie Testtelefonnummer; Antrag offen, alte Nummer unverändert, keine Selbstfreigabe. Freigabe-/Loginwechsel schon inB4-05 geprüft; hier keinen weiteren Nummernwechsel nötig machen. B8-03 offen.

B8-03 laut Nutzer bestanden. B8-04 offen:500-f-Auftrag mit300 f offen muss Archivierung ablehnen. Positiv storniertes/erstattetes Paar ausB7-03 gemeinsam archivieren, Historie prüfen, einmal wiederherstellen; gleiche IDs/storniert/0 f netto/Rest und Journal unverändert. Besitzer aktiv/verfügbar lassen.

B8-04 laut Nutzer genehmigt. Weiter B8-05 EMPLOYEE-Kundenarchiv nur lesend, keine Wiederherstellung/anderen Typen. Bei leerem Kundenarchiv konkrete Historie als Nicht geprüft melden. Rollenverbot mit authentifiziertem EMPLOYEE-Token prüfen; Loginrückleitung nach Reload reicht nicht. Noch offen.

B8-05 laut Nutzer bestanden. Weiter B8-06 ADMIN-Leistungsarchiv type=jobs, Historie auswählen und Sprache ohne Reload wechseln; Bereich/Auswahl/Seite erhalten und keine Schreibaktion. Bei fehlenden Testeinträgen geeignete separate Testleistung verwenden, mehrere Seiten nur wenn vorhanden. B8-06 offen.

Block8 vollständig laut Nutzer bestanden. Weiter Block9/B9-01 FR/EN/DE zentrale Seiten/Sprachpersistenz; Reload ohne offenen Entwurf, erneuter Login erwartet, Sprache bleibt. Geschäftsdaten/Datumsformat/kleines f prüfen. B9-01/Gesamtabnahme offen, physischer Ausdruck ungeprüft.

B9-01 laut Nutzer bestanden. Weiter B9-02 Wolof-Auswahl mit sichtbarem französischem Vorbereitungshinweis und französischen Ersatztexten; keine Woloffreigabe. Noch offen.

B9-02 laut Nutzer bestanden. Weiter B9-03 ca375–390px/schmales Fenster und Tastatur: Menü/Sprachwahl/Suche/Aktionen erreichbar, Tabelle scrollbar, Fokus sichtbar, Dialog innerhalb Viewport mit Fokusbindung/Escape-Abbruch/Fokusrückgabe. Nur Testdialog abbrechen, keine neue Buchung nötig. B9-03 offen.

B9-03 laut Nutzer bestanden. B9-04 offen: Sprachwechsel bewahrt Entwurf und ungeklärten Schreibstatus, kein automatischer POST. Unsicherheitsfall nur separate Testanlage mit kontrolliertem Offlinefehler, danach Online und vorhandenen Befehl bewusst prüfen/identisch wiederholen; keine neue Anlage bei Unklarheit. Falls nicht reproduziert als Nicht geprüft melden.
