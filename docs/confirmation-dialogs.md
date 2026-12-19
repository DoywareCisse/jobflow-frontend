# App-Bestätigungsdialoge

Der gemeinsame `ConfirmationDialog` ist am App-Root eingebunden. `ConfirmationService.confirm` liefert eine einmalige Observable-Antwort. `run` bindet Schreibaktionen an bestätigte Zustimmung, Ursprungsseite, Identität, Sitzungsversion und URL. Fachliche Vorbedingungen müssen in der Aktion erneut geprüft werden. `sequence` verbindet boolesche oder asynchrone Routenentscheidungen nacheinander.

## Bedienung

- Zentrierte Karte mit abgedunkeltem Hintergrund, dunkelblauer App-Gestaltung und übersetzten Bedienelementen.
- Abbrechen ist anfangs fokussiert; Escape bricht ab. Der native modale Dialog hält Tastaturfokus und Hintergrundinteraktion im Dialog. Nach Schließen erhält der ursprüngliche Auslöser den Fokus, sofern er noch vorhanden ist.
- Expliziter Bestätigen-Klick oder dessen Tastaturaktivierung erlaubt die Aktion. Archivierung, Storno und Zahlungskorrekturen verwenden eine rote Bestätigungsaktion.
- Ein zweiter Dialog ersetzt keinen offenen Dialog. Sitzung/Navigation/Seitenzerstörung dürfen keine wartende Schreibaktion auf einen neuen Kontext übertragen.
- Fachliche Unklarheits-/Idempotenz-/Zahlungssperren bleiben bestehen.
- Browserwarnungen beim vollständigen Neuladen/Schließen des Tabs sind browsergesteuert und können nicht im App-Design dargestellt werden.

## Manuelle Nachprüfung

1. Als ADMIN beim B7-01-Testauftrag die nächste Statusänderung öffnen: Dialog mittig, klare Beschreibung.
2. Abbrechen und Escape getrennt prüfen: keine Statusänderung und kein Schreibrequest.
3. Erneut öffnen und bestätigen: Status einmal gespeichert, Zahlungsbeträge unverändert.
4. Bei ungespeichertem Testentwurf intern weg navigieren: Abbrechen erhält Entwurf, Zustimmung verwirft bewusst.
5. Auf schmalem Bildschirm bleiben Dialog und Knöpfe im sichtbaren Bereich; lange Meldungen sind scrollbar und lesbar.

Automatisierte Tests ersetzen diese optische Nachabnahme nicht. B7-01 und Dialogdesign bleiben bis Nutzerbestätigung offen.


Nutzerabnahme: mittige Dialoge sehen gut aus und funktionieren korrekt; B7-01 ebenfalls bestanden mit unveränderten Zahlungsbeträgen. Die frühere offene Dialog-Nachabnahme ist damit erledigt.
