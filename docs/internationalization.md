# Internationalization – runtime foundation

## Agreed scope and order

Languages: French (default), English, German, Wolof. User choice is stored as a validated language code in `jobflow.language`; no credentials, personal data or tokens are stored. Storage failures leave switching usable in memory. Language switching does not reload routes, repeat HTTP requests, change API enums or clear form drafts.

## Implemented slices

Application shell/navigation/roles/session warning, employee login, separate customer login, kiosk and dashboard. The second slice adds employee list/create/edit, account list/create/permissions, customer list/detail and customer self-profile, including local validation, known error/status messages and confirmations. French/English/German catalogs share typed keys and placeholders. Native language picker is available before and after login and on the kiosk. Local catalogs require no translation provider or network call. Document language follows rendered text; Wolof currently renders French and is marked `fr`, not falsely marked as a verified Wolof translation. Existing business-date format DD.MM.YYYY remains; number formatting is locale-aware. No currency conversion.

`I18nService.text` is signal-aware in templates. `message` handles only known local canonical messages in migrated components; unknown data remains unchanged. Never translate user-entered/customer/catalogue values by searching arbitrary DOM text. New migrations should use stable typed keys directly. No authentication/session rules change.

## Pending Wolof

No Wolof wording is yet user-confirmed. `wo.ts` is intentionally empty; explicit French fallback and a visible notice are used. See [review report](wolof-review.md) and [full current word list](wolof-review.csv). Add approved values per key, preserving placeholders. When real Wolof coverage is introduced, also refine language tagging per fallback span rather than marking mixed French/Wolof content incorrectly.

## Remaining slices

1. Joint wording/placeholder/accessible-label and responsive review across the implemented pages.
2. User Wolof review and per-key approved translations.

Unmigrated screens are still German and their authenticated main content is explicitly tagged lang=de, independently of the translated shell. Add each migrated route to this language scope as subsequent slices are completed. Existing merchant data, names, stored invoice lines, identifiers and legal/accounting rules must not be translated or inferred. Preserve explicit confirmation and uncertain-write inspection; localization must never replay a command.

## Validation

Legacy German behavior tests explicitly set the language preference in `src/test-language-setup.ts`; this is test-only and does not change the production French default. Dedicated tests remove that preference to verify the real default, saved/invalid choices, storage failures, Wolof fallback/language tags, placeholders and live form-preserving switching. Integration checks verify authenticated text switching without route/HTTP changes.

Manual acceptance: first visit in French, switch all four options, confirm honest Wolof fallback, reload preference, switch while editing login fields, verify navigation/roles/session labels and mobile language picker. Other application screens and document output are not claimed translated in this slice.

## Second slice: management, flags and currency

Display-only currency is lowercase `f`, including existing PDFs/device messages and visible limits; payloads/models/validators keep `FCFA`. No amounts are converted or reinterpreted. Flags are local SVGs (France/UK/Germany/Senegal); native select remains keyboard/screenreader usable and opened options include language names. No external flag request, no visible “Langue” label. Wolof still uses explicit French fallback.

Known canonical management controller messages are translated at their rendering boundary. Dynamic confirmations use complete sentences and named placeholders; entered names/phones/roles/API enums are preserved. Existing default shared leave-guard behavior is unchanged for unmigrated screens; migrated management views pass their translator explicitly. Language switching must preserve drafts, pending/uncertain writes, owner/role restrictions and pagination/search state. Management routes and /portal/profile are now tagged with the selected rendered language; remaining pages keep German content tagging.

Manual checks: FR/EN/DE/Wolof fallback on each management list/form; empty/error states and field validation; save/phone/permission/archive confirmations with synthetic data; cancel and unknown-result inspection; flag picker by mouse/keyboard on mobile; lowercase f in invoices/PDF/customer messages without changing amounts.

## Third slice: service catalogue and order intake

Service list/editor, illustration labels and intake customer/position/payment/review/submission states now translate in FR/EN/DE. No stored service name/description or customer value is translated. New intake drafts receive a localized initial title; switching never overwrites an edited title. Known errors/validation are translated only at render boundaries; confirmations use complete parameterized sentences. Exact cents format by locale without arithmetic changes; dates remain DD.MM.YYYY. API units, priorities, currency and frozen bodies/keys remain canonical.

The intake catalogs share a tuple-checked key order to avoid repeating long identifiers in each bundled language. All602 current keys are listed for Wolof review. Login flag is22×15px inside48×36px control; header selection matches other actions42×42px (mobile38×38px), with contrast/focus/native options preserved. Wolof remains explicit French fallback.

Validation:1324 tests/49 files, app/spec TypeScript and production build pass; only existing pako warning. Added French service-create contract test, uncertain-intake retry across languages, exact money display and reactive illustration alt coverage. Manual check: catalogue/image/editor labels and errors, intake customer modes/quantities/priority/payment/review in each language; switch during an edited draft and check values remain; verify both flag sizes and keyboard use. No real writes required for visual review; use synthetic records for saving. Remaining details/payment/archive/portal/document wording is not claimed translated.

## Fourth slice: orders, invoices, payments and customer receipts

The previous catalogue/intake slice is manually accepted. Internal order/invoice lists/details now translate, including search/filter/paging, correction/archiving confirmations, statuses, cancellation/login revocation, payments, journal, reversal/refund and receipt delivery. Source controller/journal state remains canonical; known local messages translate only at the display boundary. Real names, saved lines, descriptions/reasons and API enums remain untouched. Whole parameterized sentences replace concatenated confirmations. Dates retain DD.MM.YYYY and payment times DD.MM.YYYY HH:mm; display currency f and contract FCFA remain unchanged.

Document dictionaries are a lazy module loaded by resolvers on existing guarded order/invoice routes, including the customer invoice route that reuses delivery. No translation provider. Stable documents keys are append-only; shared tuple ordering checks all three catalog lengths. The review CSV now contains897 keys and preserves entered Wolof suggestions/status. Unconfirmed Wolof uses explicit French fallback. Main language tags cover internal order/invoice routes; shared delivery has its own language tag, while remaining customer portal/archive wrappers remain German.

Message drafts and email/device-share subjects follow the selected language. Explicit PDF generation captures a stable presentation before async font/module loading. A language change revokes old files and hides output; a late result for a different language is ignored. Generate again explicitly in the selected language. No automatic payment request, print, clipboard write or message delivery occurs on switching. The pure receipt/message helpers retain their previous German default for direct callers; the UI supplies a captured locale/presentation. Physical printing and external delivery still require user/device action.

Verification:1330 tests/49 files; app/spec TypeScript and production build; six synthetic multi-page PDFs created/parsed in memory (FR/EN/DE ×80mm/A6), checking metadata, page widths and A6 heights. No new bundle/style budget warning; existing pako warning only. New tests cover order draft/query preservation, invoice status API values, uncertain payment replay with identical body/key, snapshot translator/placeholder alignment and old/late PDF invalidation. Static template audit finds only language-independent currency text. This does not claim browser wording review or physical printing.

Manual acceptance: switch FR/EN/DE and Wolof fallback on order/invoice lists/details; check filters/statuses, monetary/date formatting, correction fields and cancel dialogs. On a synthetic invoice, check payment/refund/reversal labels and confirmations. Switch during a draft without submitting. Prepare a PDF, change language, explicitly regenerate; check80mm/A6 and customer draft/subject/ready wording. Confirm catalogue refresh icon, tooltip and keyboard focus. No actual sending/printing is needed for wording review.

## Fifth slice: customer portal and archive

The order/invoice slice is manually accepted. Customer order cards/collection states, own invoice text and archive lists/history/restoration now translate FR/EN/DE. Existing customer login/profile/delivery localization remains. These guarded routes load the same lazy document catalogs; main content is tagged with the actual rendered language. All936 current keys are in the review CSV with existing proposals/status preserved. Base/management/intake catalogs share typed key order to reduce duplicate identifiers; maintain identical row ordering across languages and append stable document IDs.

Ownership checks, raw role/status/area codes, real names/reasons/history actors and immutable financial data stay unchanged. Language switching makes no API request and preserves page/selected history/in-flight reads/uncertain mutation blocking. Native archive option selection explicitly follows the actual area. Whole parameterized restore/history/invoice-link sentences insert labels literally. Business dates and f display stay as accepted; no conversion.

User clarified EMPLOYEE as strictly read-only. Customer forms, phone request/decision handlers and links now reflect this; even a stale extra permission cannot allow writing. ADMIN/MANAGER and CUSTOMER self-service retain their existing scopes. Backend HTTP and method authorization enforce the correction independently; no data migration. This role correction supersedes earlier delegated EMPLOYEE wording. Existing positive delegation tests now use MANAGER; fixtures authenticate explicitly for secured writes.

Frontend verification:1337 tests/49 files, both TypeScript projects and production build pass; only known pako warning. New portal/archive/read-only cases cover ownership, statuses, language/state retention, literal placeholders, confirmed/uncertain restores and old employee permissions. Static templates contain only unchanged ID/f text. Backend511 tests pass with no failures/errors/skips, including isolated PostgreSQL concurrency and H2 checks. Manual review pending: switch FR/EN/DE/Wolof on portal, own invoice, archive/history; check dates, amounts, URL area and keyboard labels. After backend restart, verify EMPLOYEE can read/reload but cannot edit/save/request/approve/reject; ADMIN/MANAGER positive flows and customer own profile remain usable. No real sending/printing is required.

## Acceptance – 2026-12-16

The user confirmed portal/archive localization and normal-employee read-only behavior. This supersedes earlier pending acceptance notes for that slice. Proposed next step: shared FR/EN/DE wording/accessibility/responsive consistency review, followed by user-approved Wolof terms from the existing review report. No further implementation authorized yet. Documentation-only update; actual previous verification remains recorded in both contexts. No staging or commit.

## Bearbeitbare Wolof-Liste

Für die erste Wortlautprüfung steht Wolof_Erste_30_Begriffe.xlsx unter outputs/01a25a19-1b91-79a3-9567-420b6fc4370f im gemeinsamen Projektverzeichnis bereit. Im Blatt Wolof eintragen nur die gelbe Spalte E2:E31 ergänzen, als .xlsx speichern und zur Prüfung zurückgeben. Nummern behalten; technische Zuordnung im Frontend unter docs/wolof-first-30-map.json.30 echte Ausgangsbegriffe, keine vorgegebenen Wolof-Übersetzungen und keine automatische Aktivierung. Die vollständige CSV bleibt als technische Referenz bestehen.

## Current sequence – 2026-12-17

User paused Wolof to perform whole-app manual acceptance before finance. The937-key technical review list adds the localized customer-notification heading; the editable30-term workbook stays unchanged and unapproved. Existing FR/EN/DE runtime remains active, Wolof uses French fallback. See manual-app-acceptance.md for the actual pending checklist and current employee text-only communication/document restrictions.


## Finanz-Ausgaben10.3

ExpenseTranslationKey typisiert aus expense-translations.ts (FR/EN/DE), über I18nService.loadExpenses und ADMIN-guarded Routenresolver bedarfsgeladen. Kein eager Import in Basis-DE/EN/FR, um Initialbudget zu halten. Finance-Navigationslabel bleibt im Basiskatalog. Wolof nutzt französischen Ersatz, keine ungeprüften Wolofwörter hinzugefügt. Sprachwechsel erhält Formular/ungeklärten Befehl und löst keinen Write aus.

Expense action guidance: expense.closeHint und expense.replayHint in DE/FR/EN ergänzt; Wolof nutzt weiterhin französischen Ersatz.

## Wiederkehrende Kosten10.4.3

Typed recurring.*-Katalog in recurring-translations.ts lazy über ADMIN-Resolver zusammen mit Expense-Katalog geladen. DE/FR/EN, Wolof weiterhin französischer Ersatz. Kategorie, Intervall und Status lokalisiert, Nutzernamen/Kostenbezeichnungen nicht automatisch übersetzt. Sprachwechsel verändert weder Formulare/Zeitraum/Periode noch eingefrorene Idempotenzanfragen. Neue finance.recurring/pending/pendingLink-Einstiegstexte und expense.kind.CREATED_FROM_RECURRING ergänzt. Keine Budgeterhöhung.

## Monatsfelder in wiederkehrenden Kosten

Native input[type=month] wurde für Beginn, Gültig-ab und Endmonat durch LocalizedMonthInput ersetzt, weil Browser-/Systemsprache von App-Sprache abweichen kann. Intl-Monatsnamen verwenden aktuelle App-Locale und UTC; Jahr separat, ISO-ModellYYYY-MM unverändert. Sprachwechsel darf weder Formwert/Dirty-Zustand noch gefrorene Anfrage verändern. Optionale leere Auswahl erlaubt, teilweise Auswahl ungültig. DE/FR/EN/WO-Fallback und Formularintegration automatisiert geprüft;1473 gesamter Frontendtests bestanden, manuelle Nachabnahme offen.

Monatsfeld-Nachabnahme: Nutzer bestätigt Locale-Wechsel bei stabilem Monat/Jahr und übrigen Entwürfen. Nachträgliche Gestaltung gruppiert Monat/Jahr, unveränderte CVA-/YYYY-MM-Schnittstelle;32 gezielte Tests/Build bestanden. Die Monatsnamen bleiben auch im kompakten Layout App-lokalisiert.

## Abschluss10.4.3 – Nutzerfreigabe

10.4.3 vom Nutzer abschließend genehmigt. Letzter manueller Fall bestätigt: Status, Verknüpfung zur vorhandenen Ausgabe und Periodenverlauf bleiben nach erneutem Öffnen/Aktualisieren erhalten; Finanzsummen unverändert, keine doppelte Anlage. Finale Gestaltung/Sprachwechsel/Monatswerte/Entwurfserhalt/schmale Ansicht/Tastatur/Escape und gemeinsame Finanzsperre beider Richtungen zuvor vom Nutzer bestätigt; Routenwechsel und abgebrochener Reload mit genau einmal50-f-Ausgabe ebenfalls bestätigt. Genehmigung bleibt mit ausdrücklichen Prüflücken: ACCOUNTING mangels Konto nicht manuell geprüft (automatisierte Rollen-/Routentests bestanden); bestätigter Receipt mit anschließendem GET-Ausfall nicht manuell geprüft/automatisiert bestanden; Auditgrenzfall nicht manuell massenhaft nachgestellt, Perioden-Audit101-Seiten-Grenze und spätere-Seite-Nachweis gezielt automatisiert bestanden, Expense-Quelle gleiche Codegrenze ohne separaten Grenztest. Offline-Test ist kein Beweis tatsächlichen Antwortverlusts nach Servercommit; keine Recovery nach erzwungenem Reload/Logout zugesichert. Nicht einzeln bestätigte frühere Gesprächsbeispiele nicht als gesonderte Livebeobachtung darstellen. Letzter vollständiger Frontendlauf1473/60Dateien, App-/Spec-TypeScript und Build bestanden; anschließende reine Monatsfeldgestaltung mit32 gezielten Tests/Build erfolgreich, pako-Warnung bekannt, keine Budgeterhöhung. Backend596 Tests aus10.4.2 historisch getrennt, keine erneuten Anwendungstests für Abnahmedokumentation. Beide context/AGENTS/README/HELP/Finanz-/I18n-/Abnahmeunterlagen gepflegt. Gitstatus geprüft: Backend10.4.2-Code/V27 und zugehörige Doku noch uncommittet, Frontend10.4.3 ebenfalls; Gitbefehle für zwei zusammenpassende Commits bereitstellen, kein Commit/Staging durch Agenten. Nächster geplanter Schritt10.4.4 Integration/Abschluss wiederkehrender Kosten separat, Gehälter10.5 noch nicht implementiert. Ältere10.3-Prüflücken und Wolof/physischerDruck bleiben unverändert.
