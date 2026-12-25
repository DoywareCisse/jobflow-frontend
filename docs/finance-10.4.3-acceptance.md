# 10.4.3 – Wiederkehrende Kosten im Frontend abnehmen

Status: vom Nutzer genehmigt, einschließlich Gestaltung und Bedienung, mit dokumentierten nicht manuell geprüften Sonderfällen (siehe Abschluss). Backend benötigt die bestehende V27-Fassung aus10.4.2. Keine neue Backendmigration in10.4.3. Frontend aktualisieren und als ADMIN anmelden. Bestehende Testvorlagen aus Postman bleiben nutzbar. Keine echten Geldbewegungen für die folgenden Sollposten-/Vorlagentests nötig.

## Einstieg und Darstellung

1. Finanzen -> **Wiederkehrende Kosten**. Der Link ist auch im Ausgabenbereich vorhanden. Direkte Routen: `/finance/recurring-costs`, `/create`, `/{id}`, `/{id}/periods/{YYYY-MM}`.
2. Vorlagenliste: Bezeichnung/Kategorie, Wiederholungsintervall, Betrag/Richtwert und Aktiv/Pausiert sind getrennt lesbar. Kategorie ist nicht das Intervall. Suche startet nach300ms ohne Enter; Statusfilter/Seitenwechsel/Aktualisieren lesen nur.
3. Vorlage öffnen. Die Zusammenfassung zeigt die heute gültigen Bedingungen (bei künftigem Start die erste Fassung), zukünftige Änderungen stehen unter zeitlich gültigen Fassungen. Fälligkeiten werden für den sichtbar gewählten Datumsbereich geladen, standardmäßig maximal die letzten12 Monate beziehungsweise ab Vorlagenbeginn. Ältere offene Perioden bleiben über expliziten Zeitraum auffindbar, maximal120 Monate je Abfrage.
4. Zukunft, pausierte und entschiedene Perioden sind bewusst einblendbar. Zukunft/Pause ist lesend. ADOPTED zeigt Link zur bestehenden Ausgabe, SKIPPED erlaubt nur begründete Wiederfreigabe. Keine automatische Übernahme, Zahlung oder Wiederholung.

## Erste neue Testvorlage

1. Vor dem Test Ausgabenanzahl/Finanzergebnis notieren.
2. Vorlage anlegen: `ABNAHME Oberfläche Miete`, Kategorie Miete, monatlich ab aktuellem Dakar-Monat,1000 f FIXED, Fälligkeitstag1. Optionales Ende leer lassen. Damit ist die aktuelle Periode bereits fällig, auch am Monatsersten.
3. Pflichtfelder/ungültigen Betrag prüfen, ohne Daten anzulegen. Bei korrekten Angaben App-Bestätigung lesen und speichern. Die App navigiert nach bestätigter, anhand des Verlaufs geprüfter Anlage zu den Details. Hervorgehobenen **Vorgang abschließen** drücken.
4. Genau eine Vorlage, keine neue Ausgabe oder Auszahlung, unverändertes Finanzergebnis. Seite aktualisieren: Bedingungen bleiben gespeichert.
5. Zeitlich gültige Änderung: über Vorlage ändern neue zukünftige Intervallperiode wählen, neue Bedingungen und Pflichtgrund eingeben. Frühere Vorschläge/Fassungen bleiben unverändert. Beginn/Intervall sind nach Anlage nicht bearbeitbar. Pause/Fortsetzen jeweils mit Grund und Dakar-Tagessemantik wie10.4.1.

## Übernahme als Ausgabe

1. Bei der fälligen Testperiode **Periode prüfen** öffnen; allein dadurch wird nichts geschrieben.
2. **Als Ausgabe übernehmen** wählen. Festbetrag ist vorbelegt. Belegdatum (Vorgabe heute), Fälligkeit, optional Referenz prüfen. Bei abweichendem Festbetrag oder Fälligkeit ist ein Grund zwingend. Künftiges Belegdatum wird verhindert.
3. Vor dem Schreiben mittigen App-Dialog prüfen: Vorlage/Periode, tatsächlicher Betrag, Belegdatum, Fälligkeit und Grund. Abbrechen darf keine Daten erzeugen.
4. Bestätigen. Erfolg wird erst nach geprüftem Receipt, Periodenjournal, aktuellem Stand und passendem Erstellungsereignis der Ausgabe angezeigt. Vorgang abschließen und Ausgabe öffnen.
5. Erwartet genau ein neuer unbezahlter Kostenposten über1000 f, netto0/Rest1000 f, keine Auszahlung, unverändertes Finanzergebnis. Weitere Zahlung bewusst separat über abgenommenen Ausgabenbereich. Die Periode bleibt dauerhaft übernommen, auch bei späterem Storno der Ausgabe.

## Variable Kosten

Neue fällige VARIABLE-Testvorlage mit optionalem Richtwert25000 f erstellen. Bei Übernahme muss das tatsächliche Betragsfeld **leer** sein; Richtwert wird nicht still als Rechnungsbetrag übernommen. Bewusst28750 f eintragen und bestätigen. Erwartet unbezahlte Ausgabe28750 f, keine Geldbewegung. VARIABLE ohne Richtwert ist ebenfalls erlaubt; fehlender Richtwert ist nicht0 f.

## Überspringen und wieder freigeben

Andere offene fällige Testperiode verwenden. Ohne Grund muss Überspringen verhindert werden. Mit Grund bewusst bestätigen: SKIPPED, keine Ausgabe/Geldbewegung. Mit Filter entschiedene Perioden anzeigen wieder öffnen, Wieder freigeben mit Pflichtgrund, danach AVAILABLE. Erst eine weitere bewusste Übernahme erzeugt eine Ausgabe. Alle Aktionen bleiben mit Erfasser/Zeit/Grund im Periodenverlauf erhalten; Vorlagenverlauf ist separat.

## Konkurrenz, Verbindungsfehler und Abgrenzung

- Dieselbe fällige Vorschau in zwei Tabs: eine Ansicht übernimmt; zweite alte Anfrage409. Gespeicherten Stand prüfen, dann Vorgang abschließen. Die aktuelle Ansicht zeigt die vorhandene Ausgabe, keine zweite Anlage. Veraltete Eingaben werden nicht automatisch neu gesendet.
- Offline-Test auf separater offener Testperiode: nach offline bestätigtem POST sichtbare Unklarheitsmeldung. Wieder online nur **Identische Anfrage erneut prüfen** drücken, kein neuer Schlüssel. Genau ein Ergebnis. Dieser Test allein beweist keinen tatsächlichen Antwortverlust nach Servercommit.
- Wenn nur die GET-Verifikation nach bestätigtem Receipt scheitert: **Gespeicherten Stand prüfen** sendet ausschließlich GET, niemals neuen POST.
- Solange in wiederkehrenden Kosten oder im Ausgabenbereich ein Vorgang ungeklärt ist, sind neue Writes in beiden Bereichen gesperrt. Querverweis führt zum offenen Vorgang. Bekannter bestätigter oder durch Lesen geklärter Ausgang gibt die gemeinsame Sperre frei; im eigenen Bereich weiterhin bewusst abschließen.
- Gefrorene Anfrage bleibt über Routenwechsel in der Sitzung erhalten. Browser-Neuladen wird bei ungeklärtem Vorgang gewarnt. Kein dauerhafter Recovery-Speicher über Reload/Logout behauptet; nach erzwungenem Abbruch einen unbekannten Vorgang nicht durch neue Anlage umgehen.
- Verifikation sucht in paginierten Auditdaten bis maximal101 Seiten pro Quelle. Fehlt der passende Nachweis, bleibt der Vorgang ungeklärt; keine automatische Freigabe oder Wiederholung.

## Rollen, Sprache und Bedienung

ADMIN kann Liste/Formulare lesen und bewusst bedienen. MANAGER/ACCOUNTING/EMPLOYEE/CUSTOMER dürfen die neuen Routen nicht öffnen; keine Finanzdaten/Schreibrequests. Bestehende unabhängige MANAGER-Rechnungskassierrechte bleiben unverändert.

FR/EN/DE und WO mit französischem Ersatz prüfen. Sprachwechsel erhält Entwurf, gewählte Periode, Zeitraum und unveränderlichen unklaren Befehl. Namen/Inhalte der Kosten werden nicht automatisch übersetzt. Kleines f, DD.MM.YYYY, Monat MM.YYYY und Dakar-Zeiten. Schmale Ansicht, sichtbarer Fokus, Tab/Enter/Escape, deutliche Fehlermeldungen und große Abschluss-/Prüfknöpfe prüfen.

Praktikabilität und Einfachheit ausdrücklich erneut bewerten, wie vom Nutzer gewünscht. Keine abgeschlossene Design-/Live-Browserprüfung behaupten, bevor der Nutzer geprüft hat. Frühere Prüflücken (z.B. archivierte Rechnungslinks) bleiben separat.

[Backend-Vertrag und JSON](../../../jobflow-management-api/jobflow/docs/finance-10.4.2-api.md).

Hinweis aus manueller Diagnose: Als Ausgabe übernommen bedeutet ADOPTED und bietet keine Wiederfreigabe. Für den Überspringen-/Wiederfreigabe-Test eine andere offene fällige Periode wählen; bestehende Ausgabe nicht für diesen Test stornieren. Aktueller Diagnosebefund allein bestätigt den Skip/Restore-Test nicht.

## Expliziter Abnahmestatus

Receipt bestätigt, anschließende GET-Verifikation scheitert: **nicht manuell geprüft, automatisiert bestanden**, vom Nutzer ausdrücklich so festgelegt. Gemeinsamen Sperrtest im selben Tab/ohne Reload durchführen; nach Offlinefehler vor Navigation online gehen, aber unklaren Befehl noch nicht wiederholen. So wird Sperre statt bloß fehlender Verbindung geprüft. Zwei getrennte Tabs teilen diese In-Memory-Sperre nicht; Backend-Doppelanlagenschutz bleibt separat. Manueller Sperrtest beider Richtungen noch nicht als bestanden dokumentiert.

Teilabnahme10.4.3: Nutzer bestätigt gemeinsame Finanzsperre Richtung wiederkehrende Kosten→Ausgaben bestanden: während ungeklärter Übernahme keine Ausgabe speicherbar, nach bewusster Prüfung und Abschließen wieder möglich. Gegenrichtung Ausgaben→wiederkehrende Kosten jetzt zur manuellen Prüfung, noch nicht bestanden. Im selben Tab/ohne Reload nach Offlinefehler wieder online, unklaren Ausgabenbefehl noch nicht wiederholen, Vorlagenanlage muss gesperrt bleiben; Rücklink klärt Originalvorgang, danach Freigabe. GET-Verifikation nach Receipt weiterhin nicht manuell geprüft/automatisiert bestanden. Nur Dokumentationspflege, keine neuen Anwendungstests/Codeänderungen/Commit.

Teilabnahme10.4.3: Nutzer bestätigt Finanzsperre Gegenrichtung Ausgaben→wiederkehrende Kosten bestanden. Testausgabe genau einmal100 f, netto0/Rest100 f, Finanzsummen unverändert. Beide Richtungen der gemeinsamen Sperre manuell bestanden. Nächster manueller Schritt: ungeklärte Anfrage bleibt bei Navigation innerhalb desselben Tabs erhalten; Reloadwarnung prüfen und Neuladen abbrechen, anschließend bewusst identischen Originalbefehl klären. Kein erzwungener Reload/Logout und keine Recovery über diesen Abbruch behaupten. Bekannte Einschränkung: In-Memory-Speicher nur aktuelle App-Sitzung; unbekannten Ausgang nach erzwungenem Abbruch nicht durch neue Anlage umgehen. GET-Verifikationssonderfall weiterhin nicht manuell geprüft/automatisiert bestanden. Keine Codeänderung/Anwendungstests/Commit.

## Sitzung und Auditgrenze

Routenwechsel/abgebrochener Reload mit anschließend genau einmal50 f Ausgabe laut Nutzer bestanden; keine Recovery nach erzwungenem Reload behaupten. Audit-Sonderfall nicht manuell nachgestellt: 18 gezielte Speichertests bestanden, darunter neue spätere-Seite- und exakt101-Seiten-Abbruchtests für Periodenaudit. Finanzsperre bleibt bei fehlendem Nachweis aktiv, keine automatische Schreibwiederholung. Expense-Audit hat dieselbe Grenze im Code; kein separater Grenztest dieser Quelle. Letzter vollständiger Testlauf1464 bleibt historisch separat von den18 gezielten Tests, nicht als vollständiger1466-Lauf darstellen. Nächster manueller Schritt: Sprachen/Entwurfserhalt, keine neue Buchung nötig.

## Nachprüfung: Monatsnamen beim Sprachwechsel

Nutzer meldete deutsch bleibenden Inhalt im nativen Beginn-Monatsfeld. Korrigiert durch separate App-Monatsauswahl/Jahr für Beginn/Gültig-ab/Endmonat. Nach Aktualisieren des Frontends im ungespeicherten Formular Dezember2026 wählen, DE→EN→FR→WO wechseln: Dezember/December/décembre/décembre, Jahr2026 und gewählte Periode bleiben gleich, keine Speicherung. Optionalen Endmonat löschen können; teilweise Eingabe muss Speichern blockieren. Neue Komponente5Tests/Formular2Tests, voller1473erLauf/TypeScript/Build erfolgreich. Manuelle Nachprüfung dieses Fixes noch offen; bisherige Sprachabnahme nicht voreilig als bestanden markieren.

## Monatsfelder: Funktion bestanden, Gestaltung nachgebessert

Nutzer bestätigt App-Monatsnamen und unveränderte Eingaben ohne Speicherung. Neue kompakte gemeinsame Monats-/Jahresgruppe mit Kalendersymbol, Jahrsegment und optionaler Löschaktion implementiert,32 gezielte Tests/Build bestanden. Neue optische Nachprüfung offen. Nächster manueller Schritt: schmale Ansicht ohne abgeschnittene Werte, Tab-Fokus zwischen Monat/Jahr/optionalem Löschknopf, Entwurf beim Abbrechen-Dialog mit Escape erhalten und erst danach bewusst verlassen. Keine Vorlage/Ausgabe speichern; Finanzsummen unverändert. Letzter1473erVolltest ist vom32erDesignnachtest getrennt.

Teilabnahme10.4.3: Nutzer bestätigt finale Monatsfeldgestaltung, schmale Ansicht, Tastaturbedienung und Escape korrekt; Eingaben bleiben erhalten, nichts gespeichert. Dieser Design-/Bedienfall bestanden, Gesamtfreigabe noch offen. Nächster manueller Schritt: Frontend-Sichtbarkeit/Berechtigungen der wiederkehrenden Kosten für MANAGER,ACCOUNTING,EMPLOYEE,CUSTOMER gegenüber ADMIN. Keine Finanznavigation oder neue Vorlagen-/Periodenaktionen für Nicht-ADMIN; ADMIN weiterhin zugänglich. Login-Rückleitung nach direktem URL-Neuladen ist kein eigenständiger Rollenbeweis. Backend-API403 und automatisierte neue Routenguards getrennt erhalten. Keine Codeänderung/neue Anwendungstests/Commit.

## Rollensichtbarkeit – Screenshotbefund

Vom Nutzer übermittelte Bilder: ADMIN-Ansicht mit Finances; MANAGER/EMPLOYEE/CUSTOMER ohne Finanznavigation. Für diese drei Rollen ist die gezeigte UI-Sichtbarkeit bestätigt, keine unbebilderten Schreib-/API-Aufrufe behaupten. ACCOUNTING fehlt im Bildnachweis und bleibt als manuelle UI-Kontrolle offen. Backend403 und automatisierte Guards wurden separat geprüft. Gesamtfreigabe bleibt offen.

## Rollenabschluss mit Prüflücke

Nutzer genehmigt Rollenprüfung, ADMIN-Vorlagen/Fälligkeiten zugänglich. ACCOUNTING mangels Konto **nicht manuell geprüft, automatisiert bestanden**. Kein ACCOUNTING-Konto angelegt und keine manuelle Anmeldung behauptet. Nächster abschließender Schritt: Persistenz/Verknüpfung einer bereits übernommenen Periode mit unveränderten Summen prüfen; Gesamtfreigabe noch offen.

## Abschluss10.4.3 – Nutzerfreigabe

10.4.3 vom Nutzer abschließend genehmigt. Letzter manueller Fall bestätigt: Status, Verknüpfung zur vorhandenen Ausgabe und Periodenverlauf bleiben nach erneutem Öffnen/Aktualisieren erhalten; Finanzsummen unverändert, keine doppelte Anlage. Finale Gestaltung/Sprachwechsel/Monatswerte/Entwurfserhalt/schmale Ansicht/Tastatur/Escape und gemeinsame Finanzsperre beider Richtungen zuvor vom Nutzer bestätigt; Routenwechsel und abgebrochener Reload mit genau einmal50-f-Ausgabe ebenfalls bestätigt. Genehmigung bleibt mit ausdrücklichen Prüflücken: ACCOUNTING mangels Konto nicht manuell geprüft (automatisierte Rollen-/Routentests bestanden); bestätigter Receipt mit anschließendem GET-Ausfall nicht manuell geprüft/automatisiert bestanden; Auditgrenzfall nicht manuell massenhaft nachgestellt, Perioden-Audit101-Seiten-Grenze und spätere-Seite-Nachweis gezielt automatisiert bestanden, Expense-Quelle gleiche Codegrenze ohne separaten Grenztest. Offline-Test ist kein Beweis tatsächlichen Antwortverlusts nach Servercommit; keine Recovery nach erzwungenem Reload/Logout zugesichert. Nicht einzeln bestätigte frühere Gesprächsbeispiele nicht als gesonderte Livebeobachtung darstellen. Letzter vollständiger Frontendlauf1473/60Dateien, App-/Spec-TypeScript und Build bestanden; anschließende reine Monatsfeldgestaltung mit32 gezielten Tests/Build erfolgreich, pako-Warnung bekannt, keine Budgeterhöhung. Backend596 Tests aus10.4.2 historisch getrennt, keine erneuten Anwendungstests für Abnahmedokumentation. Beide context/AGENTS/README/HELP/Finanz-/I18n-/Abnahmeunterlagen gepflegt. Gitstatus geprüft: Backend10.4.2-Code/V27 und zugehörige Doku noch uncommittet, Frontend10.4.3 ebenfalls; Gitbefehle für zwei zusammenpassende Commits bereitstellen, kein Commit/Staging durch Agenten. Nächster geplanter Schritt10.4.4 Integration/Abschluss wiederkehrender Kosten separat, Gehälter10.5 noch nicht implementiert. Ältere10.3-Prüflücken und Wolof/physischerDruck bleiben unverändert.

## Integration10.4.4 – Abschluss offen

10.4.3 genehmigt und laut Nutzer committet. Integration/Regression10.4.4 beauftragt; [Gesamtablauf und verbleibende Prüflücken](finance-10.4.4-acceptance.md). Keine automatische Ausgabe/Auszahlung oder Gesamtfreigabe, Gehälter10.5 separat.

## Abschluss10.4 – Nutzerfreigabe

10.4 einschließlich10.4.4 vom Nutzer abschließend genehmigt. Letzter Integrationsfall bestanden: Periode bleibt übernommen und mit derselben Ausgabe verknüpft, zweite Übernahme gesperrt, Summen unverändert. Zuvor einmalige1.000-f-Ausgabe ohne Geldwirkung,200-f-Barauszahlung und200-f-Lieferantenerstattung bei weiterhin stornierter Ausgabe bestätigt; netto/Rest0 f und Gewinn wieder Ausgangswert, beide Journaleinträge erhalten. Letzte ausgeführte Regression599 Backendtests/1473 Frontendtests, App-/Spec-TypeScript und Produktionsbuild bestanden; bekannte pako-Warnung. Keine neuen Tests für diese Dokumentationsfreigabe. Dokumentierte Prüflücken bleiben bestehen (ACCOUNTING ohne manuelles Konto, GET-Ausfall nach Receipt/Auditgrenze nur automatisiert im beschriebenen Umfang, kein Beweis tatsächlichen Antwortverlusts nach Commit, keine Recovery nach erzwungenem Reload/Logout, mehrtägige Pause nicht real abgewartet; frühere10.3-Lücken/Wolof/physischer Druck). Nächster vorgeschlagener Schritt10.5 Gehälter: zunächst Anforderungen, keine Implementierung automatisch beauftragt. Kein Staging/Commit durch Agenten.
