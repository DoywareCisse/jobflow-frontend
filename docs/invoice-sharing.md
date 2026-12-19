# Customer receipt and manual delivery

Aktueller Gesamtauftrag15.12.2026: Rücknahme-/Erstattungs-/Storno-UI, Auftrags-/Kunden-/Katalog-/Archivverwaltung und Kundenportal sind ergänzt; bekannte Rollen- und Finanzregeln bleiben erhalten. Sitzungssperre nach5 Minuten mit Warnung ist bestätigt, Nachrichten bleiben manuelle Geräteentwürfe. Frühere Angaben zum damals noch offenen nächsten Einzelschritt sind historische Nachweise. Gesamtfreigabe noch offen. Siehe [Gesamtumsetzung und Abnahme](app-completion.md).

Abnahmeupdate15.12.2026: Nutzer bestätigt korrekte Funktion und genehmigt09.5.3 im implementierten Zahlungs-/Journalumfang. Keine zusätzlichen Tests bei dieser Markdown-Pflege; letzte tatsächliche Nachweise in context.md. Keine neue agentenseitige Live-/Geldtransfer-/Druckprüfung. Rücknahme-/Erstattungsbedienung bleibt der vorgeschlagene nächste Schritt09.5.4; kein automatischer Commit.

## 09.5.3 – Zahlungserfassung und frische Kundenbelege

ADMIN/MANAGER können auf Rechnungsdetails Teil-/Restzahlungen mit ausdrücklicher Methode und Bestätigung erfassen sowie das Journal aufklappen. Ein sitzungsgebundener Befehl hält Körper/UUID bei Routewechsel; keine automatische Schreibwiederholung. Zahlungsergebnis wird anhand des Befehlsbelegs und eines frischen Invoice-GET geprüft. Kundenweitergabe/PDF und Statusmutation sind bei ungeklärter Zahlung gesperrt; alte PDF-URLs werden bei Ausblenden zerstört und neue PDFs erhalten die frischen Beträge. Ein späterer veralteter Detail-Read darf keinen bereits beobachteten höheren Zahlungs-/Revisionsstand überschreiben. Die bestehenden PDF-Formate und Generatorgestaltung ändern sich nicht.

Neue integrierte UI-Tests verwenden HTTP/PDF/Viewer-Testdoubles, keine echte Zustellung oder Live-Backend-Prüfung. Tatsächliche Testzahlen in context.md. Manuelle09.5.3-Abnahme am15.12.2026 vom Nutzer bestätigt; siehe [payment-ui.md](payment-ui.md). Rücknahme-/Erstattungsbedienung folgt separat; frühere09.5.2-Abnahme bleibt gültig.


Abnahmeupdate14.12.2026: Nutzer hat09.5.2 nach begleiteter Postman-Prüfung genehmigt. Ältere offene Abnahmenotizen sind historische Zwischenstände. Letzter Teststand in context.md; keine neuen Tests, keine agentenseitigen Geldbewegungen und kein automatischer Commit. Frontend-Zahlungsbedienung folgt separat.

## 09.5.2 – Kompatibilität mit Preisreduzierungen

Backend-Zahlungsjournal und atomare Preisreduzierung/Rückzahlung implementiert; manuelle Backend-Abnahme am14.12.2026 vom Nutzer genehmigt. Die bestehende Rechnungsanzeige akzeptiert optional amountReduction/paymentVersion und prüft subtotal+surcharge-amountReduction=amountTotal. Alte Belege ohne Zusatzfelder bleiben kompatibel. Detail, Kundentext und tatsächlicher PDF-Renderer zeigen die Reduzierung. Noch keine neuen Zahlungsformulare oder Journalansicht im Frontend.

Frontend1105 Tests/40 Dateien, beide TypeScript-Prüfungen und Build erfolgreich; bekannte lazy-pako-Warnung bleibt. Tatsächlicher Renderer erzeugte synthetische 80mm/A6-PDFs mit Preisreduzierung; beide einseitig, visuell als Poppler-Bilder und mit pypdf (Breite, Reduzierung und Endbeträge) geprüft. Minusdarstellung und Rundungsreserve für Bon-Seitenumbruch korrigiert. Keine reale Nachricht oder physischer Druck. Aktueller gemeinsamer Stand in context.md, [Backend-Abnahme](../../../jobflow-management-api/jobflow/docs/payment-acceptance.md).


Implemented 2026-12-14, pending user acceptance. The 09.4.5 PDF workflow below supersedes the original text-only/HTML-print scope. Digital first; paper printing is the explicit fallback. No automatic delivery provider, actual sending or print-job verification is implemented.

## Customer content

Receipt number/date, customer, services with quantities and totals, subtotal/surcharge/total, paid/balance, expected pickup date and actual work status. Creator label uses the existing stored employeeName. No internal IDs, revision, administration actions, merchant details invented from photos, or localhost/admin page URL. Paper additionally shows unit prices. A ready message includes services/amounts and is available only for non-cancelled COMPLETED work; sending does not change payment or collection status.

## Device actions

- mailto opens a draft for a usable invoice email address.
- WhatsApp uses the international phone and percent-encoded message text, per [official Click-to-Chat documentation](https://faq.whatsapp.com/5913398998672934/).
- SMS uses a phone/body draft according to [RFC 5724](https://www.rfc-editor.org/rfc/rfc5724), subject to device/client support.
- Native text-only sharing uses [Navigator.share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share); available targets depend on the device. It does not prove delivery. Telegram can be chosen if offered by the device; otherwise copy the text into the desired chat. No synthetic public URL is shared.
- Clipboard denial/absence falls back to selecting the visible read-only message text. Aborted sharing is not retried automatically.
- [Window.print](https://developer.mozilla.org/en-US/docs/Web/API/Window/print) opens the print dialog only after the explicit paper fallback choice. Native browser paper/PDF options and optional headers/footers are controlled by the user. A separate server-generated PDF attachment is not included.

No app is launched and no customer contact is transmitted before an explicit action. Recipient and message preview are visible. Customer output disappears during unresolved status mutations and after session loss. Tests mock print/share/clipboard and simulated HTTP; actual device handoff and print layout require manual acceptance in context.md.

## Actual small-format PDF workflow (09.4.5)

User approved both 80mm variable-height receipt pages and A6 105x148mm, explicitly rejecting A4. Local pdf-lib/fontkit generation with embedded licensed Noto Sans produces real files. Generate first, then native file sharing with canShare({files}); unsupported file sharing falls back to download/manual attachment. Direct mailto/wa.me/sms drafts still carry text, not a pretend attachment. No internal URL is sent.

Paper fallback opens the same already generated PDF in a viewer; user then selects the supported small paper and 100% scale and confirms actual print. Generic window.print on the administrative HTML is no longer the workflow. Printer support for small/roll media is not guaranteed without model/driver verification. Native share/dialog/file download do not establish delivery or paper output.

Files and Blob URLs are scoped to owner/session/invoice/format and cleaned up on change/destroy. Creation loads the PDF libraries and local fonts only on explicit request. Source/license of the unmodified fonts are in public/fonts/noto-sans. No company/merchant details or tax rules invented. Content includes stored employeeName, services, exact server monetary amounts and due date/status. No new provider or backend mutation.

Synthetic short PDFs (one page each) in ignored output/pdf were generated by the actual app renderer and visually inspected using Poppler; stress documents with long names/28 items span4 narrow or6 A6 pages. pypdf/pdfplumber checks confirm text, bounds, page sizes and totals/page numbers. User-side printer/share acceptance remains open. New package sources: [pdf-lib](https://pdf-lib.js.org/), [Noto font source and license](https://github.com/notofonts/noto-fonts/tree/main/hinted/ttf/NotoSans). Latest executed frontend regression1096 plus TypeScript/build passed; pako CommonJS warning is isolated to lazy PDF generation.

## Acceptance update — 2026-12-14

User reports the current invoice/PDF workflow works perfectly, accepting implemented09.4.3–09.4.5 scope. Older pending-acceptance notes are historical. This does not establish individually observed real channel delivery or physical printer output by the agent. Documentation-only update, no new tests or sending/printing. Last frontend1096 plus TypeScript/build; last backend445 from09.4.3. Provide scoped commits excluding image additions and ignored synthetic PDFs.

## Integration closure — 09.4.6

Combined ADMIN/MANAGER app workflows now verify the accepted receipt flow through collection, with no payment change and no previous PDF after relogin. Transport/PDF generation/viewer are mocked in those app tests; actual existing PDF artifacts were separately structurally rechecked. Frontend1098/TypeScript/build and backend445 passed again. See invoice-integration.md for closure evidence and limitations. Final closure confirmation remains separate from the preserved user feature acceptance; no real message or print proof.

Abschlussfreigabe14.12.2026: Nutzer hat den erfolgreichen Prüfbericht09.4.6 bestätigt; Kapitel09.4 im vereinbarten Umfang abgeschlossen. Ältere offene Abschlussnotizen sind historisch. Keine neuen Tests oder zusätzlichen realen Versand-/Drucknachweise. Nach Nutzer-Commit Zahlungsanforderungen/Backend-Vertrag als09.5.1 separat abstimmen.


## Neue Rechnungsdetail-Gestaltung

Kundendaten und Zahlungsübersicht getrennt, Rest hervorgehoben, Katalogtabelle, Fortschrittskarte, separate Zahlungen und Belegausgabe. Weitere Aktionen bündelt Storno/Zugangssperre mit unveränderten Bestätigungen. Zahlung erfassen in der Zusammenfassung scrollt/fokussiert nur; echte Buchung bleibt im bestätigten Zahlungsformular. PDF und digitale Entwürfe bleiben während ungeklärter Änderungen gesperrt, Fertigmeldung nur bei bestätigtem COMPLETED und erlaubter Rolle. Papier ist weiterhin bewusst gewählter Fallback. Manuell Desktop/Mobil, Statuswechsel, Teilzahlung/Korrektur, Journal und PDF nach frischer Verifikation prüfen; aktuelle automatische Nachweise in context.md. Optische Abnahme offen.

## Order/invoice localization – 2026-12-16

FR/EN/DE now cover internal order/invoice lists/details, order correction/status/cancellation, payment entry/journal/reversal/refund and receipt delivery. Complete local confirmations and known errors translate at render boundaries; stored business data, raw enums, calculations and frozen writes are preserved. Lazy document catalogs load before guarded routes. Customer drafts/subjects and small PDFs/print use the selected language; PDF operations capture language and stale-language files/results are discarded, with no automatic regeneration or sending. Shared receipt host has its own language tag. Catalogue refresh is an accessible icon matching the list actions. Wolof remains French fallback;897 keys are awaiting review. Verified1330 tests/49 files, both TypeScript projects, production build and six in-memory multi-page receipt checks across FR/EN/DE and80mm/A6; only existing pako warning. Manual acceptance pending; backend unchanged. Remaining portal/archive wording is a subsequent slice.

## Manual whole-app acceptance and employee notifications – 2026-12-17

Wolof is paused. Use the new frontend docs/manual-app-acceptance.md, starting with Block1; all manual result fields are initially open. Finance follows explicit whole-app acceptance and still needs detailed rules/roles.

EMPLOYEE may read and prepare customer text drafts/copy/share, including a ready notification only for COMPLETED noncancelled work. Employee PDF controls are absent and PDF handlers/service reject calls before resources/rendering, with session rechecks after async work. Existing ADMIN/MANAGER/ACCOUNTING documents and CUSTOMER-owned PDFs remain available. No new backend write permission or automatic sending. PDFs are generated locally, so this correction changes frontend authorization rather than a server PDF endpoint. Frontend1352 tests/50 files, both TypeScript projects and production build pass; only existing pako warning. Backend unchanged/not rerun (last511 successful tests). No manual browser/provider/print result claimed, no normal DB mutation or commit.
