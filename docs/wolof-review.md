# Wolof – Übersetzungsbericht zur gemeinsamen Prüfung

Aktuell pausiert (17.12.2026): zunächst manuelle Gesamtabnahme und anschließend Finanz. Die technische Liste enthält937 Schlüssel; die30er-Excel bleibt unverändert zum späteren Ausfüllen. Noch keine Wolof-Freigabe oder automatische Übernahme.

## Hier anfangen: 30 Begriffe in Excel

[Bearbeitbare Excel-Datei mit 30 Begriffen](../../../outputs/01a25a19-1b91-79a3-9567-420b6fc4370f/Wolof_Erste_30_Begriffe.xlsx)

Öffne das Blatt **Wolof eintragen** und ergänze nur die gelbe Spalte **Deine Wolof-Übersetzung** (E2:E31). Französisch und die deutsche Erklärung zeigen dir die Bedeutung. Lass einen schwierigen Ausdruck leer; wir klären ihn gemeinsam. Behalte die Nummern, speichere als Excel-Datei und gib die Datei zur Prüfung zurück. Die technischen Schlüssel brauchst du nicht zu bearbeiten. Die vollständige Liste unten bleibt eine Referenz für spätere Etappen.

Die technische Zuordnung steht separat in wolof-first-30-map.json. Die Datei enthält Vorschläge zum Eintragen, keine freigegebenen Wolof-Texte. Keine automatische Aktivierung oder Übernahme auf ähnlich klingende Begriffe.

Stand: 16.12.2026. Dieser Bericht enthält **keine als korrekt ausgegebenen Wolof-Übersetzungen**. Fachbegriffe und Bedienformulierungen sollen mit deiner Hilfe festgelegt werden. Die französischen und deutschen Texte erklären den gewünschten Sinn.

## Aktueller Stand

- Etappe 1: Kopfbereich/Navigation, Mitarbeiterlogin, Kundenlogin, Ruhebildschirm und Dashboard.
- Etappe 2: Mitarbeiter-, Konten- und Kundenverwaltung einschließlich Profile, Zusatzberechtigungen, Fehlermeldungen und Bestätigungen.
- Standardsprache: Französisch; Reihenfolge der Auswahl: Français, English, Deutsch, Wolof.
- Wolof ist technisch auswählbar. Solange kein Wortlaut bestätigt ist, erscheinen französische Ersatztexte mit sichtbarem Hinweis. Es wird kein vollständig übersetztes Wolof vorgetäuscht.
- `src/app/core/i18n/wo.ts` ist bewusst leer. Bestätigte Basiskatalog-Formulierungen werden dort je Schlüssel ergänzt. Die nachgeladenen documents-Schlüssel benötigen bei Freigabe einen eigenen partiellen Wolof-Katalog und die entsprechende Laufzeitzuordnung; die CSV allein aktiviert keine Übersetzung. Die deutsche/englische/französische Fassung bleibt getrennt.
- Etappen3–5: Leistungskatalog/Auftragsannahme, Aufträge/Rechnungen/Zahlungen/Belege sowie Kundenportal und Archiv sind umgestellt; gemeinsame Wortlautprüfung und Wolof-Freigabe bleiben offen.

## So kannst du antworten

Schreibe zum Beispiel `W01: …`, `W02: …`. Eine verständliche Umschreibung ist ebenso willkommen wie ein kurzes Wort. Nenne gern, ob ein französisches Lehnwort im Laden natürlicher ist. Bitte zuerst W01–W12 prüfen; die restlichen Begriffe können danach folgen.

Noch zu entscheiden: neutrale oder persönliche Anrede, bevorzugte Wolof-Schreibweise und einheitliche Verwendung von französischen Fachwörtern. Diese Entscheidungen sind offen, keine Vorgaben.

## Priorität: kurze Begriffe mit möglicher Mehrdeutigkeit

| Nr. | Schlüssel | Deutsch / Französisch | Bedeutung im Laden | Dein Wolof |
|---|---|---|---|---|
| W01 | `nav.orders` | Aufträge / Commandes | Ein Auftrag umfasst die vom Laden angenommene Wäsche und Leistungen; keine Online-Bestellung. | offen |
| W02 | `nav.intake` | Auftragsannahme / Nouvelle commande | Kundenangaben, Wäsche und Leistungen beim Abgeben erfassen. | offen |
| W03 | `nav.invoices` | Rechnungen / Factures | Dokument mit Leistungen, Gesamtbetrag, bezahltem Betrag und Rest; vom Zahlungsbeleg zu unterscheiden. | offen |
| W04 | `nav.services` | Leistungen / Prestations | Einzelne Katalogtätigkeiten wie Waschen, Bügeln, Trocknen; kein technischer Dienst. | offen |
| W05 | `status.OPEN` | Offen / En attente | Auftrag angenommen, Bearbeitung noch nicht begonnen. Bedeutet hier nicht automatisch unbezahlt. | offen |
| W06 | `status.IN_PROGRESS` | In Bearbeitung / En cours | Die Wäsche wird gerade bearbeitet. | offen |
| W07 | `status.COMPLETED` | Abholbereit / Prêt à retirer | Bearbeitung fertig, Kunde kann seine Sachen abholen. | offen |
| W08 | `status.COLLECTED` | Abgeholt / Retiré | Der Kunde hat seine Sachen bereits erhalten. | offen |
| W09 | `session.lock` | Sitzung sperren / Verrouiller la session | Mitarbeiterbildschirm sperren und zum Ruhebildschirm wechseln; keine Kontodeaktivierung. | offen |
| W10 | `session.logout` | Abmelden / Se déconnecter | Die aktuelle Anmeldung beenden; Benutzerkonto bleibt bestehen. | offen |
| W11 | `auth.signIn` | Anmelden / Se connecter | Sich mit Telefonnummer und Zugangsdaten anmelden, nicht ein neues Konto registrieren. | offen |
| W12 | `auth.password` | Passwort / Mot de passe | Geheimes Kennwort, keine Telefonnummer oder Rechnungsnummer. | offen |
| W13 | `role.ADMIN` | Administrator / Administrateur | Technische Rolle mit administrativen Berechtigungen; nicht zwangsläufig Geschäftsinhaber. | offen |
| W14 | `role.MANAGER` | Manager / Responsable | Interner Verantwortlicher mit den bestehenden Manager-Berechtigungen. | offen |
| W15 | `role.EMPLOYEE` | Mitarbeiter / Employé | Angestellte Person des Geschäfts. | offen |
| W16 | `nav.archive` | Archiv / Archives | Aus normalen Listen ausgeblendete Daten bleiben gespeichert; keine endgültige Löschung. | offen |
| W17 | `nav.accounts` | Konten / Comptes | Benutzerzugänge zur App, keine Bankkonten. | offen |
| W18 | `nav.masterData` | Stammdaten / Référentiels | Gemeinsamer Menübereich für Kunden und Leistungskatalog. | offen |
| W19 | `dashboard.unknown` | Anzahl nicht geladen / Nombre non chargé | Es liegt noch kein bestätigter Zählerstand vor; nicht dasselbe wie null Aufträge. | offen |
| W20 | `auth.customerTitle` | Kundenzugang / Espace client | Separater Zugang zu eigenen Aufträgen und Rechnungen, kein Mitarbeiter-Kiosk. | offen |

## Vollständige Sätze der bisherigen Umstellungen

Bitte möglichst als natürlichen Satz formulieren. Platzhalter `{seconds}` und `{name}` müssen exakt erhalten bleiben; ihre Position darf sich ändern.

| Nr. | Schlüssel | Französische Vorlage | Bedeutung / Besonderheit | Dein Wolof |
|---|---|---|---|---|
| P01 | `session.warning` | La session sera verrouillée dans {seconds} secondes. | Vorwarnung vor automatischer Bildschirmsperre; Sekunden werden eingesetzt. | offen |
| P02 | `session.continue` | Continuer | Knopf, um die Arbeit fortzusetzen und die Sperrfrist zurückzusetzen. | offen |
| P03 | `kiosk.touch` | Touchez l’écran pour vous connecter | Hinweis auf dem Mitarbeiter-Ruhebildschirm. | offen |
| P04 | `auth.customerIntro` | Connectez-vous avec votre numéro de téléphone et un numéro de facture autorisé. Votre compte est créé avec votre première facture ; aucune inscription séparée. | Kundenkonto entsteht bei erster Rechnung; keine Selbstregistrierung. | offen |
| P05 | `auth.customerError` | Connexion impossible. Vérifiez le téléphone, la validité du numéro de facture et la connexion réseau. | Keine Auskunft darüber, ob Telefonnummer oder Rechnung existiert; allgemeine Fehlermeldung. | offen |
| P06 | `auth.rateLimit` | Trop de tentatives de connexion. Veuillez patienter. | Zu viele Loginversuche; Kunde/Mitarbeiter soll warten. | offen |
| P07 | `auth.welcome` | Bienvenue, {name} ! | Personenname wird unverändert eingesetzt. | offen |
| P08 | `error.safeRead` | Les données n’ont pas pu être chargées de façon fiable. Veuillez réessayer. | Aktuellen Stand erneut laden, nicht automatisch erneut speichern oder Geld buchen. | offen |
| P09 | `dashboard.intake` | Saisir le client et les prestations | Kurzer Untertitel zum Erfassen einer neuen Annahme. | offen |
| P10 | `dashboard.invoices` | Ouvrir les paiements et les justificatifs | Zugang zu Zahlungen und Belegen, keine neue Zahlung durch den Link. | offen |

## Fachbegriffe für die nächsten Schritte

Ein Teil dieser Begriffe wird inzwischen in der umgestellten Verwaltung verwendet. Für die Geld- und Belegfunktionen folgt die sprachliche Umstellung noch. Die Wolof-Wortwahl wird gemeinsam geklärt, weil eine ungenaue Formulierung Folgen für Kunden oder Geldbuchungen hätte.

| Deutsch / Französisch | Gemeinte Bedeutung | Dein Wolof |
|---|---|---|
| Gesamtbetrag / Montant total | Aktuell geschuldeter Rechnungsbetrag. | offen |
| Bereits bezahlt / Déjà payé | Bereits tatsächlich erhaltener, aktuell angerechneter Betrag. | offen |
| Restbetrag / Reste à payer | Noch zu zahlen; bei Storno kann null ohne vollständige Zahlung gelten. | offen |
| Teilzahlung / Paiement partiel | Nur einen Teil des offenen Betrags entgegennehmen. | offen |
| Zahlung erfassen / Enregistrer un paiement | Tatsächlich erfolgte Zahlung dokumentieren; kein automatischer Geldtransfer. | offen |
| Fehlbuchung zurücknehmen / Annuler une écriture erronée | Falsch erfasste Zahlung durch Gegenbuchung korrigieren; keine tatsächliche Rückzahlung. | offen |
| Erstattung / Remboursement | Tatsächlich an den Kunden zurückgegebenes Geld dokumentieren. | offen |
| Preisreduzierung / Réduction du prix | Forderung nachvollziehbar vermindern, getrennt von Geldrückzahlung. | offen |
| Auftrag stornieren / Annuler la commande | Auftrag/Rechnung abbrechen; offener Rest entfällt, Zahlung wird nicht automatisch zurücküberwiesen. | offen |
| Archivieren / Archiver | Datensatz aus normalen Listen ausblenden und historisch erhalten. | offen |
| Wiederherstellen / Restaurer | Archivierten Datensatz erneut verfügbar machen. | offen |
| Beschäftigungsstatus / Statut d’emploi | Aktivität des Mitarbeiters; getrennt vom Kontostatus. | offen |
| Kontostatus / Statut du compte | Zustand des Benutzerzugangs, keine Aussage über Bankkonto oder Zahlung. | offen |
| Telefonnummer freigeben / Valider le changement de téléphone | Antrag auf Änderung einer Kundennummer bestätigen. | offen |
| Ergebnis unklar / Résultat non confirmé | Vorgang könnte gespeichert sein; nur gespeicherten Stand prüfen, nicht blind erneut auslösen. | offen |
| Voraussichtlich abholbereit / Retrait prévu | Geplanter Termin, keine Fertigmeldung. | offen |
| Rechnung / Facture und Beleg / Justificatif | Rechnung dokumentiert Forderung; Beleg kann die Zahlung oder Kundenausfertigung dokumentieren. | offen |
| Barzahlung / Espèces | Tatsächlich erhaltenes Bargeld. Orange Money und Wave bleiben Produktnamen. | offen |
| Stück / Pièce und Kilogramm / Kilogramme | Abrechnungseinheiten; Mengen bleiben unverändert. | offen |
| Express / Express | Schnellere Bearbeitung mit vereinbartem Zuschlag. | offen |

## Vollständige Wortlautliste

[CSV mit allen Schlüsseln der bisherigen Umstellungen](wolof-review.csv) enthält Französisch, Deutsch, Englisch, ein leeres Wolof-Feld und den Bestätigungsstatus. Sie dient der Erfassung deiner Antworten; sie wird nicht automatisch als geprüfte Übersetzung importiert.

## Übernahmeregeln

1. Unklare Formulierungen bleiben französische Ersatztexte.
2. Erst dein bestätigter Wortlaut kommt in den Wolof-Katalog; Fachbedeutung und Platzhalter werden geprüft.
3. Personen-/Leistungsnamen, eingegebene Daten und API-Werte werden nicht automatisch übersetzt.
4. Datumsangaben behalten zunächst das bereits vereinbarte Format `DD.MM.YYYY`; FCFA-Beträge werden nicht umgerechnet.
5. Abschließend prüfen wir Formulierungen auf echtem Bildschirm und Beleg, insbesondere bei Geld- und Statusaktionen.

## Ergänzung: Verwaltung und Zugangsrechte

Die folgenden Begriffe sind jetzt in der zweiten Etappe enthalten und benötigen ebenfalls deine Wolof-Prüfung. Die CSV enthält alle aktuellen Katalogschlüssel, nicht nur die erste Etappe. Bereits eingetragene Vorschläge bleiben erhalten und werden weiterhin nicht automatisch freigegeben.

| Nr. | Französisch / Deutsch | Bedeutung | Dein Wolof |
|---|---|---|---|
| M01 | Statut d’emploi / Beschäftigungsstatus | Ob der Mitarbeiter aktiv beschäftigt ist; getrennt vom Konto. | offen |
| M02 | Statut du compte / Kontostatus | Zustand des Benutzerzugangs. | offen |
| M03 | Accorder / retirer l’autorisation / Berechtigung erteilen / entziehen | Zusatzrecht, Kundentelefonänderungen zu bestätigen oder abzulehnen. | offen |
| M04 | Archiver / Archivieren | Ausblenden bei historischer Aufbewahrung; kein Löschen. | offen |
| M05 | Au moins un administrateur doit rester / Mindestens ein Administrator muss bleiben | Ein tatsächlich anmeldungsfähiger Administrator muss erhalten bleiben. | offen |
| M06 | Changement de téléphone / Telefonänderung | Antrag auf neue Kundennummer, nicht direktes Überschreiben durch den Kunden. | offen |
| M07 | Vérifier l’état enregistré / Gespeicherten Stand prüfen | Nur lesen; unbestätigte Schreibvorgänge nicht blind wiederholen. | offen |
| M08 | Résultat non confirmé / Ergebnis nicht bestätigt | Speicherung kann bereits erfolgt sein, trotz fehlender Antwort. | offen |
| M09 | Compte utilisateur / Benutzerkonto | Zugang zur App, kein Bankkonto. | offen |
| M10 | Actif / inactif / Aktiv / inaktiv | Je nach Kartenbeschriftung Beschäftigung oder Konto, nicht Zahlung. | offen |
| M11 | Connexion possible / Login möglich | Abgeleitete Zugangsmöglichkeit, zusätzlich zum Kontostatus. | offen |
| M12 | Abandonner les modifications / Änderungen verwerfen | Nicht gespeicherte Eingaben aufgeben. | offen |

Die Währung wird sichtbar als kleines `f` ausgegeben. Der technische Code bleibt FCFA. Die Flaggenauswahl verwendet Frankreich für Französisch, Großbritannien für Englisch, Deutschland für Deutsch und Senegal für Wolof; die Sprachnamen bleiben im geöffneten Auswahlfeld lesbar.

## Ergänzung: Leistungskatalog und Auftragsannahme

Die CSV enthält jetzt602 Schlüssel. Bitte Wolof-Vorschläge und vorhandene Platzhalter erhalten; keine Formulierung wurde automatisch freigegeben.

| Nr. | Begriff | Gemeinte Bedeutung | Dein Wolof |
|---|---|---|---|
| I01 | Prestation / Leistung | Katalogeintrag, keine einzelne Auftragsposition. | offen |
| I02 | Illustration zuordnen | Nur das Erkennungsbild ändern, nicht den Preis. | offen |
| I03 | Stück / Kilogramm | Abrechnungseinheit; technische API-Werte bleiben gleich. | offen |
| I04 | Preisvorschau | Berechnete Vorschau, noch keine gespeicherte Rechnung. | offen |
| I05 | Normal / Express | Normal: drei Bearbeitungstage Montag–Samstag; Express mit bestehendem Zuschlag. | offen |
| I06 | Bereits bezahlt | Erfasster Anfangsbetrag, keine digitale Zahlungsabwicklung. | offen |
| I07 | Prüfansicht | Angaben vor dem verbindlichen Bestätigen kontrollieren. | offen |
| I08 | Neues / bestehendes Kundenprofil | Kundenanlage im gemeinsamen bestätigten Vorgang oder vorhandenen Kunden verwenden. | offen |
| I09 | Unklares Speicherergebnis | Anfrage könnte gespeichert sein; keine neue Aufnahme blind erzeugen. | offen |
| I10 | Dieselbe Anfrage erneut prüfen/senden | Bewusste Wiederholung des eingefrorenen Befehls mit identischem Schlüssel. | offen |
| I11 | Leistung archivieren | Historische Rechnungspositionen und gespeicherte Preise bleiben bestehen. | offen |
| I12 | Restbetrag | Noch offener Rechnungsbetrag, getrennt von Gesamtbetrag und bereits bezahlt. | offen |

## Ergänzung: Aufträge, Rechnungen und Zahlungsjournal

Die CSV enthält jetzt897 Schlüssel. Bei documents-Schlüsseln die Zuordnung beibehalten; Platzhalter wie `{amount}`, `{number}`, `{status}` und `{reason}` unverändert übernehmen. Keine Wolof-Formulierung wurde automatisch freigegeben.

| Nr. | Begriff | Gemeinte Bedeutung | Dein Wolof |
|---|---|---|---|
| R01 | Auftragskorrektur | Bestehenden Auftrag anpassen; gespeicherte Preise vorhandener Positionen bleiben erhalten. | offen |
| R02 | Auftragsstatus / Zahlungsstatus | Arbeitsfortschritt und Geldstand sind getrennte Zustände. | offen |
| R03 | Abholbereit / abgeholt | Fertige Arbeit wartet noch auf den Kunden / wurde bereits übergeben. | offen |
| R04 | Auftrag stornieren | Offener Rest entfällt; keine automatische Rückzahlung von erhaltenem Geld. | offen |
| R05 | Fehlbuchung zurücknehmen | Falsch erfassten Zahlungseingang berichtigen; kein tatsächlicher Geldrückfluss. | offen |
| R06 | Erstattung | Tatsächlich zurückgezahltes Geld dokumentieren; bei aktivem Auftrag zugleich Preisreduzierung. | offen |
| R07 | Nettobezahlt | Erhaltene Zahlungen abzüglich Rücknahmen/Erstattungen. | offen |
| R08 | Ursprungsbuchung / Bezug | Verknüpfung der Korrektur zur ursprünglichen Zahlungsbuchung. | offen |
| R09 | Übernommener Saldo | Historischer Anfangsstand, keine neue Kassenbewegung. | offen |
| R10 | Ergebnis unklar | Buchung kann gespeichert sein; nur denselben eingefrorenen Vorgang bewusst erneut prüfen. | offen |
| R11 | Rechnung storniert, Rest null | Null ist hier kein Nachweis vollständiger Zahlung. | offen |
| R12 | Rechnungszugang sperren | Nummer für neue Kundenanmeldungen sperren; bestehende Sitzungen bleiben bestehen. | offen |
| R13 | Fertigmeldung vorbereiten | Nachrichtentext/Entwurf öffnen, noch kein Versand und keine bestätigte Zustellung. | offen |
| R14 | Beleg digital / Papier | Kleine PDF weitergeben; Papier nur bewusst als Ersatz. | offen |
| R15 | Zeitangaben in Gerätezeit | Journal zeigt lokale Uhrzeit des verwendeten Geräts. | offen |

## Ergänzung: Kundenbereich, Archiv und reine Leserechte

Aktuell936 Schlüssel. Vorhandene Vorschläge/Status bleiben erhalten; keine Wolof-Formulierung ist automatisch bestätigt. Die neue EMPLOYEE-Leseregel ersetzt frühere Hinweise auf genehmigungsfähige normale Mitarbeiter.

| Nr. | Ausdruck | Bedeutung für die Übersetzung | Dein Wolof |
|---|---|---|---|
| K01 | Meine Aufträge / meine Rechnung | Nur Daten des angemeldeten Kunden; kein Zugang zu fremden Kundendaten. | offen |
| K02 | Voraussichtlich abholbereit | Geplanter Termin; von tatsächlich fertig oder bereits abgeholt unterscheiden. | offen |
| K03 | Auftrag storniert | Keine Abholung vorgesehen; Rest null ist kein Zahlungsnachweis. | offen |
| K04 | Archiv / wiederherstellen | Historisch aufbewahren und später wieder aktivieren; kein Löschen. | offen |
| K05 | Verlauf / ausgeführt von | Gespeicherte Ereignisse und deren ursprüngliche Akteure. | offen |
| K06 | Zusammengehöriges Paar | Auftrag und Rechnung werden gemeinsam wiederhergestellt; benötigte Besitzer müssen verfügbar sein. | offen |
| K07 | Nur lesen / Öffnen | Ansehen und Daten neu laden, aber keine fachlichen Änderungen durch EMPLOYEE. | offen |
| K08 | Altes Zusatzrecht | Ein früher gespeichertes Recht erlaubt EMPLOYEE trotzdem keine Schreibaktionen. | offen |
| K09 | Berechtigter Manager | MANAGER mit gesondertem Telefonfreigaberecht; ADMIN darf aufgrund seiner Rolle freigeben. | offen |
| K10 | Unklarer Wiederherstellungsstand | Gespeicherten Stand gezielt prüfen, nicht automatisch erneut schreiben. | offen |


Finanz-Ausgaben10.3: Neue expense.*-Beschriftungen sind in einem lazy FR/EN/DE-Katalog enthalten und verwenden für Wolof französischen Ersatz. Frühere Wortlisten decken diese neuen Begriffe noch nicht vollständig ab; keine Woloffreigabe behaupten. Wortlistenübernahme als eigener Schritt, Benutzerübersetzungen unverändert.

10.4.3: Neue recurring.*-Begriffe (Kostenvorlage, Fälligkeit, Richtwert, Periodenübernahme, Überspringen/Wiederfreigabe und sichere Speichermeldungen) verwenden französischen Ersatz. Bestehende Wortlisten/Excel decken diese neuen Texte noch nicht vollständig ab. Keine automatische Wolof-Freigabe behaupten und Benutzerübersetzungen nicht überschreiben.

Monatsauswahl10.4.3: monthLabel/yearLabel/clearMonth ergänzt; Wolof zeigt weiterhin französische Labels und Monatsnamen, keine unbestätigte Wolofübersetzung. Bestehende Benutzereinträge/Wortlisten unverändert.
