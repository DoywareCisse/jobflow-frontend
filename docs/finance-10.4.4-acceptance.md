# 10.4.4 – Integration und Abschluss wiederkehrender Kosten

Status: Integration beauftragt; abschließende manuelle Freigabe für 10.4.4 noch offen. 10.4.3 ist bereits vom Nutzer genehmigt und der Zwischenstand laut Nutzer committet.

## Automatisierte Integrationsfälle

Drei zusätzliche Backendtests verbinden die bestehenden Dienste mit der isolierten PostgreSQL-Testdatenbank:

1. Überspringen → Wiederfreigeben → einmalige Übernahme → Barauszahlung → echte Teilerstattung → Storno → verbleibende Erstattung. Vorlagen und Übernahme ändern keine Geldsummen. Nach Storno bleibt die Periode verbraucht; identischer Replay liefert den ursprünglichen Beleg, ein neuer Übernahmeversuch erzeugt keine zweite Ausgabe.
2. Zwei getrennte Perioden und eine zukünftige Vorlagenfassung: bestehende Herkunftssnapshots bleiben unverändert, auch nach einer begründeten Änderung einer noch unbezahlten Ausgabe. Neue Preise gelten erst für die zukünftige Fassung.
3. Eine alte Kostenperiode wird heute per Wave bezahlt: nur der heutige Dakar-Tag, seine Montag–Sonntag-Woche und sein Kalendermonat erhalten die Auszahlung; die alte Kostenperiode und andere Zahlungsarten erhalten keine Geldbewegung.

Bestehende Konkurrenz-, Rollback-, Rollen-, Kalender-, UI-, Sprach-, Sperr- und Wiederholungsprüfungen bleiben Bestandteil der Regression. Keine neue Migration oder Änderung des fachlichen Produktionscodes erforderlich.

## Abschließender manueller Gesamtablauf

Nur synthetische Testdaten verwenden. Als ADMIN unter Finanzen den heutigen Zeitraum und alle Zahlungsarten wählen. Ausgangswert **G** für Gewinn auf Zahlungsbasis notieren. Während dieses Tests keine anderen Geldbuchungen durchführen.

| Schritt | Bewusste Aktion | Erwartung |
| --- | --- | --- |
| 1 | Eine neue, fällige monatliche Testvorlage mit Festbetrag 1.000 f anlegen; Beginn im laufenden Monat, Fälligkeit Tag 1. | Noch keine Ausgabe oder Auszahlung; Ergebnis G. |
| 2 | Eine fällige Periode prüfen und als Ausgabe übernehmen; Vorgang abschließen. | Genau eine verknüpfte Ausgabe: Soll 1.000 f, netto ausgezahlt 0 f, Rest 1.000 f; Ergebnis G. |
| 3 | Über den Ausgabenlink 200 f bar auszahlen und abschließen. | Netto 200 f, Rest 800 f; heutiges Ergebnis G − 200 f. |
| 4 | Diese Ausgabe mit Pflichtgrund stornieren. | Storniert, netto weiterhin 200 f, Rest 0 f; Ergebnis weiterhin G − 200 f. Keine automatische Rückzahlung. |
| 5 | Zur ursprünglichen Auszahlung eine echte Lieferantenerstattung über 200 f mit Pflichtgrund erfassen. | Storniert, netto 0 f, Rest 0 f; Ergebnis wieder G. Auszahlung und Erstattung bleiben getrennt im Journal. |
| 6 | Ursprüngliche Periode mit Filter für entschiedene Perioden erneut öffnen und aktualisieren. | Weiterhin übernommen, gleicher Ausgabenlink, keine zweite Übernahme; Verlauf erhalten. |

Die Geldaktionen dienen der Testabnahme; die App dokumentiert Zahlungen, sie führt keine Bank- oder Mobile-Money-Transaktion aus. Nach Nutzerbestätigung dieses Gesamtablaufs kann 10.4 mit den unten genannten Einschränkungen abgeschlossen werden. Gehälter 10.5 bleiben ein eigener Folgeschritt.

## Bewusst verbleibende Prüflücken und Grenzen

- ACCOUNTING mangels Konto nicht manuell geprüft; automatisierte Rollen-/Routentests bestanden.
- Bestätigter Receipt mit anschließendem GET-Ausfall: nicht manuell geprüft, automatisiert bestanden. Standprüfung sendet nur GET.
- Auditgrenze nicht mit großen Live-Datenmengen geprüft. Periodenquelle: späterer Nachweis und Grenze von 101 Seiten automatisiert geprüft. Ausgaben-Erstellungsquelle verwendet dieselbe Grenze, ohne separaten Grenztest.
- Offline-Replay beweist keinen tatsächlich nach Servercommit verlorenen Antworttransport. Kein dauerhafter Recovery-Speicher nach erzwungenem Reload/Logout.
- Mehrtägige Pause ohne Nachholen nicht durch reales Warten geprüft; Kalenderfall automatisiert, gleichentägiges Fortsetzen manuell bestätigt.
- Frühere 10.3-Lücken (Ausgabenlisten-Seitenwechsel, archivierte Rechnungslinks), physischer Ausdruck und vollständiges Wolof bleiben unverändert.

Praktikabilität und Einfachheit werden bei der abschließenden Nutzerabnahme erneut bewertet. Keine automatische Gesamtfreigabe aus bestandenen Tests ableiten.

Verifikation10.4.4: vollständige Backend-Suite599 Tests bestanden,0 Fehler/0 übersprungen; vollständige Frontend-Suite1473 Tests in60 Dateien bestanden. App-/Spec-TypeScript und Produktionsbuild erfolgreich; nur bekannte pako-CommonJS-Warnung, keine Budgeterhöhung. Drei neue Backend-Integrationstests; fachlicher Produktionscode/Schema unverändert. Abschlussabnahme10.4.4 bleibt offen.

Teilabnahme10.4.4: Nutzer bestätigt einmalige Übernahme bestanden: genau eine Ausgabe mit Soll1.000 f/netto ausgezahlt0 f/Rest1.000 f, Gewinn unverändert. Nächster manueller Schritt: auf derselben Ausgabe200 f CASH auszahlen; erwartet netto200 f/Rest800 f und heutiger Gewinn um200 f niedriger. Auszahlung noch nicht bestätigt; Gesamtfreigabe10.4.4 offen. Dokumentationspflege ohne neue Anwendungstests; letzte Regression599 Backend-/1473 Frontendtests sowie TypeScript/Build bestanden bleibt unverändert.

Teilabnahme10.4.4: Nutzer bestätigt Barauszahlung200 f bestanden: netto ausgezahlt200 f/Rest800 f, genau ein CASH-Journaleintrag, Gewinn um200 f gesunken. Nächster manueller Schritt: dieselbe Ausgabe mit Pflichtgrund stornieren; erwartet CANCELLED/netto200 f/Rest0 f, keine automatische Erstattung, Gewinn gegenüber Stand nach Auszahlung unverändert. Storno noch nicht bestätigt; Gesamtfreigabe10.4.4 offen. Nur Dokumentation, keine neuen Anwendungstests; letzte Regression599 Backend-/1473 Frontendtests plus TypeScript/Build bleibt gültiger letzter Nachweis.

Teilabnahme10.4.4: Nutzer bestätigt Lieferantenerstattung200 f korrekt: Ausgabe bleibt storniert, netto ausgezahlt0 f/Rest0 f, Auszahlung und Erstattung getrennt im Journal, Gewinn wieder auf Ausgangswert. Nächster letzter Integrationsschritt: ursprüngliche Kostenperiode mit entschiedenen Perioden erneut öffnen/aktualisieren; erwartet weiterhin ADOPTED, identischer Link zur stornierten Ausgabe, keine erneute Übernahme, Verlauf und Summen unverändert. Dieser Persistenzfall und Gesamtfreigabe10.4.4 noch offen. Keine neuen Anwendungstests bei Dokumentationspflege; letzte Verifikation599 Backend-/1473 Frontendtests sowie TypeScript/Build bestanden. Bestehende Prüflücken unverändert.

## Abschluss10.4 – Nutzerfreigabe

10.4 einschließlich10.4.4 vom Nutzer abschließend genehmigt. Letzter Integrationsfall bestanden: Periode bleibt übernommen und mit derselben Ausgabe verknüpft, zweite Übernahme gesperrt, Summen unverändert. Zuvor einmalige1.000-f-Ausgabe ohne Geldwirkung,200-f-Barauszahlung und200-f-Lieferantenerstattung bei weiterhin stornierter Ausgabe bestätigt; netto/Rest0 f und Gewinn wieder Ausgangswert, beide Journaleinträge erhalten. Letzte ausgeführte Regression599 Backendtests/1473 Frontendtests, App-/Spec-TypeScript und Produktionsbuild bestanden; bekannte pako-Warnung. Keine neuen Tests für diese Dokumentationsfreigabe. Dokumentierte Prüflücken bleiben bestehen (ACCOUNTING ohne manuelles Konto, GET-Ausfall nach Receipt/Auditgrenze nur automatisiert im beschriebenen Umfang, kein Beweis tatsächlichen Antwortverlusts nach Commit, keine Recovery nach erzwungenem Reload/Logout, mehrtägige Pause nicht real abgewartet; frühere10.3-Lücken/Wolof/physischer Druck). Nächster vorgeschlagener Schritt10.5 Gehälter: zunächst Anforderungen, keine Implementierung automatisch beauftragt. Kein Staging/Commit durch Agenten.
