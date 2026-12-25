# Frontend collaboration

## Workflow and context

- Communicate in German. Use English for code, test names, and Git commit messages.
- Read `context.md` before continuing frontend work and compare its claims with the actual repository. Treat historical sections as background, not verified current state.
- Work in small, understandable steps. Explain the relevant Angular and RxJS concepts, implementation, and test results. Allow the user to review each step before moving to the next one.
- If the user explicitly authorizes multiple steps or coordinated backend/frontend work, complete that scope without requesting repeated intermediate approval.
- Keep `context.md` current after every change and after user acceptance. Record the implemented scope, actual validation results, acceptance status, known limitations, and the next small step. Distinguish implemented, automatically verified, and manually accepted work; do not claim unperformed checks or completed lessons.
- After every implementation step, documentation change, and acceptance, maintain both `context.md` and `AGENTS.md` in both projects. Update the documentation review note below even if durable rules remain unchanged. Review the remaining project Markdown files and update affected README/help instructions. This maintenance is part of the task, not an optional follow-up.
- For coordinated changes, also update `../../jobflow-management-api/jobflow/context.md` and follow that project's `AGENTS.md`. Keep changing test counts and commit/acceptance status in the context files, not in these durable instructions.
- Include the context update in the same proposed commit as the accepted implementation. Documentation-only changes do not require rerunning application tests.
- After acceptance, provide concrete Git commands with an English commit message. Let the user execute them unless explicitly asked to perform the commit. Preserve existing staged and unstaged user changes.
- Do not store secrets or real personal data in documentation, fixtures, or tool output.

## Current development priority

- Current status: recurring costs10.4 including integration10.4.4 are user-accepted and complete within documented scope and test gaps. Earlier pending-acceptance notes are historical. Preserve immutable sources, period uniqueness, explicit money movements and session recovery limits. Next proposed work is10.5 salary requirements, not yet authorized implementation.

- Active milestone: 10.4.4 integration is authorized; 10.4.3 is user-accepted and the prior work was committed according to the user. Complete regression checks and the linked recurring-cost/expense/finance lifecycle; final manual integration approval remains pending. Preserve all documented manual gaps and immutable migrations. See frontend docs/finance-10.4.4-acceptance.md. This current entry supersedes earlier proposed-next-step notes.

- Active milestone: 10.4.3 recurring-cost frontend user-accepted with explicitly documented manual gaps (ACCOUNTING unavailable; GET-after-receipt and audit-boundary special cases automated only). Final month design/language/draft/accessibility and expense-link persistence accepted. Next proposed milestone is10.4.4 integration/closure; payroll10.5 remains separate. Backend10.4.2 was reported working by user; preserve V27 and its immutable sources/period decisions. See frontend docs/finance-10.4.3-acceptance.md. ADMIN-only routes/forms; explicit review and reason checks, no automatic expense/payout/retry. Actual variable amount stays blank until entered. RecurringSubmissionService freezes command/context, verifies matching receipt/audit and adopted expense source; only identical deliberate replay for unknown transport outcome, GET-only after confirmed receipt. Shared FinanceCommandLock blocks new expense/recurring writes while the other area is unresolved. Preserve session isolation, draft/language state and existing independent invoice payment rights. Do not claim forced-reload recovery or live/manual acceptance from mocked tests.

- Current finance milestone:10.2 user-accepted;10.3 manual expenses user-accepted with explicit manual gaps (pagination and archived invoice links); final action button design accepted. New V25 migration, ADMIN-only expense HTTP/service/routes, immutable ledger/audit, versioned cost edits/payouts/reversals/supplier refunds/cancel. Shared idempotency stripes before one expense row, atomic request receipt/ledger/audit, no backdating. Expense reversal restates original period; genuine refund uses own date. Finance now includes recorded operating payouts/refunds (expensesIncluded=true) without asserting complete salary/historical cost coverage. Recurring templates/payroll remain10.4/10.5. Never change applied migration checksums. See backend docs/finance-10.3-api.md and frontend docs/finance-10.3-acceptance.md.

- Confirmed10.1 rules: reversal restates original reporting period while retaining later audit entry; new expense payouts and genuine refunds use server recording day in Dakar, no user backdating/future date. A replacement booking is new and dated today. Separate document/salary period from cash-report date; do not pretend late recording proves actual earlier cash date. 10.1 UML/data model approved;10.2 explicitly authorized and implemented, later steps remain separate.

- Current finance decision supersedes earlier option3: user wants result/profit updated with every actual customer payment. Use clearly labelled cash-basis result (Gewinn auf Zahlungsbasis): effective customer inflows minus genuine customer refunds minus genuine operating payouts plus genuine expense refunds. Do not treat income alone, planned costs, salary obligations, private deposits or internal transfers as full operating profit. No completion/collection-based attribution. Keep confirmed Dakar/Monday–Sunday/calendar-month periods.10.1 contract in backend docs/finance-10.1-contract.md is a proposal; reversal restates original period and backdating is prohibited, 10.2 income-only implementation now exists; later expense/salary steps remain unimplemented.

- Finance planning is now authorized and drafted in backend docs/finance-requirements.md (frontend docs/finance-plan.md). 10.1 model approved;10.2 implemented with manual acceptance pending, later scope still planned. Confirmed finance choices: ADMIN-only including salary; monthly salary with advances/partial payouts; manual expenses and recurring-cost suggestions only (no automatic posting/payment). Existing MANAGER invoice payment rights unchanged. Correction-period/no-backdating policy chosen; 10.1 model approved; review each subsequent milestone; business calendar and cash-based timing are already chosen. Reuse immutable payment sources; distinguish cash movement from profit, planned cost from payout, refund from reversal, and internal transfer from expense. Preserve existing role boundaries and prevent duplicate salary/expense counting. Proposed steps10.1–10.8 require incremental review.

- Current acceptance status: user passed manual Blocks1–9, including B9-04. App functional acceptance is complete; earlier pending acceptance notes below are historical. Physical printing remains explicitly untested, full Wolof wording unapproved, and the last uncertain test command has not been proven resolved. Never create a new command/key to bypass an unresolved intake; inspect/replay the identical existing command deliberately once online.
- Historical planning scope (current milestone above takes priority): payment-ledger cash flow versus earned income/profit, expenses, payroll, recurring/unexpected costs and day/week/month reports. Finance remains unimplemented; Wolof wording still awaits user input.

- Authoritative order rule: MANAGER may intake/create and read orders, but only ADMIN may edit/save existing order content, change status, cancel or archive. Keep intake and assignment-management policies separate in UI/handlers/HTTP/service guards; do not remove security annotations to accommodate old manager tests. ADMIN may edit an OPEN order accepted by a different employee while preserving original customer/acceptor and all immutable-price/financial/status safeguards. Existing independent payment/customer/document rules remain unless separately changed.
- User reported the role discrepancy under B2-02, with an OPEN ADMIN order. User has now accepted Block2 and confirmed ADMIN OPEN-order editing/saving and MANAGER create/read. Proceed with Block3; do not infer separate R-A-04 status/cancel/archive acceptance. Blocks1 and2 are accepted; overall acceptance, finance and Wolof are not complete. Refresh/restart application versions before user retesting.

- Authoritative sequence: manual functional acceptance is now user-complete (Blocks1–9). Use frontend docs/manual-app-acceptance.md for scope and exclusions. Specify finance next; do not claim finance, physical printing or full Wolof translation complete. Keep user observations distinct from automated results.
- EMPLOYEE may read and deliberately inform customers through text drafts/copy/device channels, with ready messages only for completed noncancelled orders. No PDF creation/download/file sharing/printing or business mutations. Enforce component and PDF-service entry points, session changes and customer ownership, not just hidden controls. Retain existing ADMIN/MANAGER/ACCOUNTING document rights and CUSTOMER-owned PDF access. Notifications do not grant server write permission or trigger automatic sends.

- User manually accepted portal/archive localization and normal-employee read-only behavior. Next proposed work is a joint FR/EN/DE consistency/accessibility/responsive review, then user-approved Wolof wording. No new implementation authorized by the next-step question; preserve all financial/ownership/session and read-only-role boundaries.

- Authoritative role correction: ordinary EMPLOYEE is read-only. Customer GET remains allowed, but profile writes, phone requests and decisions must be blocked in UI/handlers, HTTP security and relevant service methods even with legacy phone permissions. Never grant a new phone-write permission to EMPLOYEE; stale flags may be explicitly revoked. ADMIN/MANAGER customer writes and CUSTOMER-owned self-service remain as specified; session/logout/lock commands are allowed. Preserve method-level authorization; trusted fixture writes must establish test authentication, including worker threads, rather than weaken production guards.
- Latest slice: order/invoice translations accepted; customer portal/own invoice and archive/history/restore now FR/EN/DE with correct content-language tags. Preserve ownership, read-only staff scope, area/page/selected history and uncertain-write blocks across language changes. Native archive option selection follows the actual URL area. Shared typed key ordering covers base/management/intake/document catalogs; keep stable IDs/row order across languages. Wolof remains French fallback pending the936-key review. New slice/manual read-only-role acceptance pending.

- Latest slice: catalogue/intake accepted; order/invoice lists/details, payment/journal/reversal/refund and receipt sharing/PDF now localized FR/EN/DE. Lazy document catalogs load through guarded-route resolvers; append new documents keys without renumbering existing ones. Preserve canonical financial/controller state, raw enums, drafts and frozen body/key across language changes. Capture one language for explicit async PDF generation; revoke old-language outputs and ignore late results without automatic regeneration/sending. Shared receipt host tags its own language; remaining portal/archive wording is not claimed translated. Catalogue refresh uses an accessible icon and compact component-scoped styling. Manual new-slice acceptance pending; Wolof review remains open.

- Latest slice: management translations accepted; catalogue list/editor/illustrations and intake/review/submission now FR/EN/DE. Preserve exact arithmetic, raw API enums, drafts, frozen writes and idempotency across language switches. Shared intake key order is tuple-checked across catalogs; do not reorder one language independently. Login flag remains compact; header picker matches lock/logout dimensions (42px, mobile38px). Wolof remains French fallback with pending review CSV. Manual catalogue/intake acceptance pending; remaining screens are not claimed translated.

- User accepted initial language switching and authorized management translations. Employee/account/customer lists/forms/permissions and self-profile now use FR/EN/DE; preserve canonical state, API enums, drafts and guarded writes. Display currency is lowercase f everywhere (including generated customer copy/PDF), while contract currency remains FCFA. Native flag picker uses local FR/UK/DE/SN symbols and readable option names, no visible language label. Wolof remains explicit French fallback pending user review; preserve existing suggestions in the expanded CSV. Manual second-slice acceptance pending.


- User accepted shell/logo and authorized staged internationalization. French is the default; picker order FR/EN/DE/Wolof and only a validated language code persists. First slice translates shell/auth/kiosk/dashboard; other screens remain German with explicit content language. Preserve routes, drafts, auth/session/write semantics and accepted DD.MM.YYYY business dates. Wolof remains explicit French fallback until user-confirmed wording; consult frontend docs/wolof-review.md/.csv and docs/internationalization.md. Never claim full app/Wolof translation complete. Legacy German test setup is test-only; dedicated tests verify the real French default.


- User authorized the shell design before four-language internationalization. Use local decorative SVG icons, clear role labels, separate labelled lock/logout controls and responsive disclosure navigation with Escape/route-close focus handling. Preserve auth/session/role/customer-kiosk contracts. Complete and review shell design before the subsequent French/English/German/Wolof translation phase; do not claim translations implemented yet.


- User approved customer portal order cards with status-aware collection text, separate total/paid/balance and customer invoice links. No stale due-date predictions for completed/collected/cancelled orders; cancellation takes precedence. Preserve owner/session checks and read-only customer scope. Page-scoped stylesheet loads once; manual visual acceptance pending.


- User approved employee-directory layout: top-right live search, persistent count/size/refresh header and grouped administrative columns. Basic view remains ID/name/phone only, without email/job/status/edit/create details. Preserve URL/server search/session guards and catalogue Edit styling; page-scoped stylesheet loads once. Manual visual acceptance pending.


- User approved account-list redesign: top-right live search, five grouped columns, separate German account-status badge/login eligibility and compact status/rights actions. Keep URL/debounce/paging and all status-write/session/last-admin/self-account guards. Scoped account-list layout stylesheet loads once via styles.scss. Manual visual acceptance pending.


- User approved employee-create styling aligned with employee edit: personal/contact/job groups, responsive fields, compact Cancel/Create, separate-account notice and existing success feedback. Preserve all form validation, role/session and submit guards. Manual visual acceptance pending.


- User approved account-permissions layout: account overview, distinct additional-permission badge/card, explicit ADMIN role-right explanation and collapsible archive actions/self-archive notice. Scope feedback to its UI operation while preserving existing confirmation, verification, uncertainty, session and leave guards. Manual visual acceptance pending.


- User approved employee-account creation design: two cards for candidates/access, accessible refresh icon, German role labels, side-by-side passwords, collapsible extended rules and compact Cancel/Create. Preserve native association of separate candidate select with the same FormControl/form, password clearing, allowed roles and session/write guards. Manual visual acceptance pending.


- User approved employee-edit design: grouped profile fields, separate employment-status card, collapsible archive actions outside profile form, compact Cancel/Save. Preserve validation, self-phone logout notice, self-archive prohibition, dirty/mutation/session guards and confirmation workflows. Manual visual acceptance pending.


- User approved archive design: persistent area/refresh header, catalogue-style rows and compact actions, separate labelled history card with close/cancelled reads, DD.MM.YYYY HH:mm dates. Preserve ADMIN-only verified restoration and customer-archive read permissions, paired restore and uncertainty/leave/session guards. Manual visual acceptance pending.


- User chose and approved customer-list redesign before archive work. Preserve existing server search/paging/role/session behavior; use top-right native search, permanent card header actions, four grouped ID/customer/contact/action columns and catalogue-style Edit link. Customer creation remains in intake. Manual visual acceptance pending.


- User approved dashboard layout: role-gated intake entry, native full-card shortcuts, four filtered status cards, accessible refresh icon, unknown counts shown as —. Keep explicit count loading and session-scoped existing server totals; customer dashboard has only portal/profile links. Manual visual acceptance pending.


- User approved customer-detail design: separate profile/phone cards, catalogue-style phone-request table with German statuses and DD.MM.YYYY, right-aligned decisions for authorized staff, collapsible ADMIN archive controls. Preserve self-profile ownership, confirmations, verification and dirty/session guards. Manual visual acceptance pending.


- User approved assignment-detail redesign. Preserve existing correction/archive guards and stored prices; progress is orientation, status action links to verified invoice workflow rather than adding another writer. Native collapsible correction/admin actions and catalogue-style tables. Manual visual acceptance pending.


- User accepted invoice detail and approved invoice-list redesign. Search/payment filtering must run server-side before pagination/count; preserve ownership and archived exclusion. CANCELLED takes precedence;0/0 active invoices count as PAID. Preserve URL state across pages/detail return and cancel stale reads. No payment mutation or migration in this slice; visual acceptance pending.


- User accepted intake styling and approved invoice detail redesign: distinct payment/order status, customer/details vs financial summary, catalogue-style lines, separate progress/payments/customer copy, rare actions in native details. Preserve all guards, confirmations, immutable payment commands, verification, PDF invalidation and digital-first paper fallback. Summary payment action only scrolls/focuses and must never book. Visual acceptance pending.


- User approved intake layout implementation: customer/services/completion, compact visual catalogue with local search, selected-line table, sticky provisional summary (stacked before Review on small screens). Preserve existing review/atomic submit/payment/ownership/uncertain-write contracts. Piece +/- is guarded and bounded, kg retains decimal input. Header shows logo without JobFlow text as requested. Manual visual acceptance pending.


- User accepted login styling and explicitly approved employee-only kiosk: logo after5-minute inactivity; whole-screen native link wakes employee login. Remove customer entry from kiosk AND employee login; keep /customer/login independently accessible with existing ownership guards. Idle employee login returns to kiosk, wake resets its timer, customer login is excluded. No public domain/QR invented.


- User approved login typography/layout: inherited application font,24px semibold centered Login under logo,14px semibold left-aligned field labels, equal-width fields and full-width dark-blue submit. Preserve native label associations, focus, validation/loading and authentication behavior. Visual implementation acceptance pending; kiosk customer-link decision remains separate.


- Order overview design follows catalogue reference: search top-right with embedded submit icon and accessible hidden label; New order primary action; status filter/refresh in table header; compact row links, fully readable invoice reference, separate pagination. Preserve URL filtering, role/session constraints and keyboard search. Visual acceptance pending.


- User-supplied Ma Foote Ci logo must appear on every web route: shared authenticated header plus employee/customer login and kiosk. Use public/images/brand/ma-foote-ci-conservative.jpeg on regular web pages and ma-foote-ci-complet.jpeg only on the kiosk (both square1254px); retain older assets, preserve aspect ratio and accessible alt text. Do not infer merchant/tax details or alter PDF contracts incidentally.


- User approved the catalogue form layout proposal: separate service fields and illustration, bounded120px preview, price/unit together, bottom Cancel/Save, stacked on mobile. Preserve form/session/write guards and edit-only historical-price hint. Template/styles are separate files; implementation awaits manual visual acceptance.


- User requires ALL application tables to follow the accepted service catalogue reference, including compact right-hand Edit actions. Central table styling now covers workflow, invoice, archive and journal tables as well. Visual acceptance pending.


- User accepted catalogue table spacing/alignment on2026-12-15 and requested the same treatment for employee, account and customer lists. Use the shared opt-in directory-table CSS classes (loaded once via src/styles.scss), matching header/cell alignment and role-dependent columns. Keep phones unbroken, wrap longer person/contact text and preserve existing actions/permissions. These three adapted tables await visual acceptance; catalogue approval remains valid.


- User accepted the Edit link appearance on2026-12-15 and authorized table spacing/alignment next. Current design slice starts with the catalogue: matching header/cell alignment, compact ID/actions, centered units, right-aligned prices, readable wrapping and row spacing. Preserve accepted Edit/illustration controls, native table semantics and existing mobile minimum width. Review this catalogue slice before automatically restyling other tables.


- User accepted the Edit action's right-hand column placement on2026-12-15. Current design refinement makes that link visibly interactive through underlined text, a decorative pencil, subtle surface/border, hover and keyboard focus. Preserve native RouterLink semantics and accepted placement; new appearance awaits visual acceptance.


- User accepted the compact illustration-assignment placement on2026-12-15. Current catalogue design step moves Edit out of the ID cell into a compact ADMIN-only action column at the table end. Keep ID cells limited to IDs and preserve accepted image/name/button placement. Review this design step before broadening visual changes.


- Current user request2026-12-15: review design one area at a time, starting with links/navigation. Keep the current change scoped to link presentation, grouping and responsive navigation; wait for this visual acceptance before moving on to other design areas. Reuse central src/styles/links.scss, keep real anchors, visible focus, compact table links and permission-based menus. Existing functional acceptance is separate from design approval.


- Full known app scope is implemented and automatically verified on2026-12-15; manual overall acceptance is pending. Read the newest context summary, frontend docs/app-completion.md and backend docs/app-completion-api.md before continuing. Preserve the integrated workflows, customer ownership, read-only internal invoice policy, financial role boundaries, session-specific idempotency/revocation and immutable migrations V21–V24. Do not interpret older slice-only next-step statements as current restrictions or new acceptance requests. Do not commit without the user's requested acceptance/commit workflow.


- User confirmed a 5-minute idle lock with warning on 2026-12-15. Keep warning 30 seconds before expiry, explicit Continue/Lock now, neutral kiosk, and independent server enforcement. Ready messages remain explicit device drafts; no provider integration. Overall app implementation remains authorized and in progress, including updated read-only internal invoice access. Earlier slice-only restrictions below are historical and superseded for this scope.


- On2026-12-15 the user explicitly broadened authorization to complete the entire app against known requirements, not only payment09.5. Remaining agreed modules may be implemented together without repeated per-lesson approval. See frontend docs/app-completion.md. Preserve accepted business rules, ownership/role restrictions, migrations and scoped commit workflow. Ask only genuinely missing business/provider configuration while progressing independent work. Do not invent provider integrations, password/role-reset policy, offline/native features or claim unimplemented modules complete.


- User authorized09.5.3 on2026-12-15. Frontend invoice detail now supports ADMIN/MANAGER payment entry (partial/full balance, explicit CASH/ORANGE_MONEY/WAVE, reference, confirmation) and explicitly opened paged journal. One session-owned immutable payment body/key survives routes in memory, never logout/reload/storage. Preserve explicit same-command replay only for unresolved writes; acknowledged writes retry verification GET only. Validate actor account separately from invoice creator, original receipt versus fresh invoice, and monotonic paymentVersion/revision. Block payment/status/customer output while relevant mutations remain unresolved; regenerate PDF from verified current data. Cancel older overlapping detail reads and retain already observed newer financial versions. Legacy reads without version remain display-only. Backend09.5.2 acceptance persists; user explicitly accepted09.5.3 on2026-12-15. Do not re-request acceptance. Propose09.5.4 reversal/refund controls as the next separately authorized slice. No reversal/refund write UI in this slice; existing backend methods remain.


- User explicitly accepted09.5.2 after guided Postman checks on2026-12-14. Backend payment scope, reversal and price-reduction/cancelled refunds are accepted. Preserve V21/V22 correction and existing tests; do not re-request backend acceptance. This is user-reported acceptance, not agent-observed live end-to-end/provider/printer proof. Provide scoped English Git commands without staging/committing automatically; keep illustration assets/README separate. The user has since authorized09.5.3; payment entry/method/confirmation/journal are implemented and user-accepted on2026-12-15.


- Flyway startup correction (2026-12-14): preserve the original applied V21 checksum1401927529; its later nullable-reason strengthening belongs in V22, never an edited V21. Do not repair history or disable validation to hide a mismatch. A running IDE/devtools app may apply a migration before implementation is finished; never assume a newly written version is unapplied. PostgreSQL test profile now uses jobflow_test with dedicated jobflow_regression schema, preserving the previously patched public test history. H2 and application datasource configuration are unchanged. Payment migration test explicitly verifies original V21 then upgrades to V22; user has since resumed API testing and accepted the backend scope; agent did not independently verify application migration history.


- All payment business decisions are resolved (2026-12-14): ADMIN/MANAGER only, CASH/ORANGE_MONEY/WAVE, separate erroneous-booking reversal and actual refund with immutable originals and reasoned counterentries. After the alternatives were explained, the user confirmed options 2 and 3 and rejected option 1. A price reduction must reduce the receivable through a traceable invoice correction; refund overreceived money without reopening the waived amount as debt. Cancelled assignments/invoices retain zero balance and received money may be refunded. Preserve original invoices/payment entries through linked correction and counterentry records. Keep invoice adjustment distinct from actual money returned; update related aggregates atomically. No automatic provider transfers. Do not re-ask these decisions. Implement the complete backend journal with migration, all legacy payment writers, idempotency, stale-state protection and PostgreSQL concurrency verification before frontend payment controls. Existing unknown methods must remain explicitly unknown. Protect internal ledger GET before broad invoice GET access. See backend docs/payment-rules.md and docs/payment-journal-plan.md; backend foundation is implemented and user-accepted on2026-12-14. See docs/payment-api.md and docs/payment-acceptance.md. New writes require expected total/paid/revision/paymentVersion plus actor-scoped UUID idempotency. Legacy intake/PUT remain journaled with explicitly unknown method; do not invent CASH or change old intake fingerprints. Non-cancelled refunds atomically reduce total and paid equally, retaining original revision and cumulative amountReduction; prior unpaid balance stays unchanged. Cancelled balance stays zero. Preserve reductions through later assignment corrections. Frontend09.5.3 now includes user-accepted payment entry/journal plus reduction/customer PDF compatibility; reversal/refund controls remain separate.

- Historical 09.5.1 payment contract inspection (superseded by the implemented09.5.2 API for new commands) is complete; see backend docs/payment-contract.md. Existing PUT /api/invoices/{invoiceId} with paid:true settles the current full balance for ADMIN/MANAGER under a transactional invoice lock. At that inspection, no free partial-payment API, journal or confirmation contract existed; these are now provided by09.5.2 (payment-api.md). ACCOUNTING is not implicitly authorized to write.
- Distinguish aggregate amountPaid partial states from accepting arbitrary partial-payment commands. Repeated full settlement is only state-idempotent at unchanged totals, not a keyed payment receipt. Payment scope is agreed; UI must use the new command contract and guard stale confirmed amounts under the same lock; invoice revision is not automatically a payment @Version. Existing creator employeeName is not cashier identity. Preserve DB no-overpayment constraints and separate collection from payment. Expanded payment scope and business rules are confirmed; implement and verify the backend foundation before frontend controls.

- The user approved 09.4.6 after its successful report on 2026-12-14; chapter 09.4 is closed within agreed invoice scope. Preserve earlier acceptance and real-check limitations. After the user commit, proposed next slice is 09.5.1 payment requirements/backend-contract review; agree full/partial payments, cashier roles and duplicate/overpayment handling before implementation. No implicit new payment/provider permissions. Keep illustration changes separate.

- 09.4.6 integration closure was explicitly authorized and technically verified. Two new complete app tests (ADMIN/MANAGER) cover intake, fresh invoice, ready workflow, both PDF formats, collection with unchanged payment, fresh list and no old PDF after relogin. HTTP/PDF/viewer are test doubles; do not claim real delivery/printing or browser-backend end-to-end. Existing 09.4.1–09.4.5 acceptance persists; the user has now approved the closure result. Agree payment scope separately next.

- On 2026-12-14 the user confirmed the current invoice enhancements (09.4.3–09.4.5) work perfectly and accepted the integrated scope; 09.4.2 was already accepted. This supersedes older pending-acceptance wording. Do not infer individual channel delivery or physical printer proof from that report. Next agree any chapter integration closure; no automatic new payment/provider/search/image scope. Provide scoped backend/frontend Git commands; keep unrelated image assets/docs and ignored samples separate.

- 09.4.5 explicitly approves both small PDF/print formats: 80mm receipt and A6 (105x148mm); A4 was rejected. Generate real local PDFs, not screenshots or renamed text. Keep typography, wrapping, totals and page numbers verified by rendering actual generator output. Use the same PDF for digital output and manual PDF-viewer printing. Do not claim that an unspecified ordinary printer supports roll/small paper. No merchant data/tax details inferred from reference photos.
- PDF creation is explicit and lazy; fonts are local with their license. Bind files/Blob URLs to current invoice, format and owner session, abort font loading and revoke stale URLs. File sharing checks native canShare({files}) on a separate explicit click; fallback is download/manual attachment, not pretending mailto/wa.me text is an attached PDF. Preserve digital-first paper fallback and unknown-mutation gating. User accepted this PDF/format scope on 2026-12-14.

- 09.4.4 digital-first customer copy/manual ready notification and paper fallback were explicitly clarified and implemented, pending manual acceptance. Include services and stored employeeName as requested. No provider integration exists yet. Distinguish manual device drafts/share/print from confirmed delivery and automatic backend notifications. Never share localhost/internal admin invoice URLs as reachable customer links. Customer-facing output must omit internal identifiers/actions; text sharing uses text/title only; explicit PDF file sharing uses a prepared real File after canShare({files}). Neither a draft nor a device dialog proves delivery. Print only after the explicit paper fallback button in the normal UI; use print-only customer content and hide navigation/admin controls. Suppress output for unresolved mutations and stale/destroyed sessions. do not invent merchant details/tax rules. Automatic ready notification belongs after committed COMPLETED with deduplication/error handling and an explicitly selected channel/provider, not a desktop scheduled automation.

- 09.4.3 invoice enhancements are authorized: NORMAL = three following Monday-through-Saturday days, skip Sundays, no holiday calendar; accepted day excluded, EXPRESS unchanged. Reuse AssignmentDeadline and matching provisional frontend counting. Do not mass-recalculate existing dates. Invoice dueDate and assignmentStatus are current assignment values; load assignments in the existing invoice batch query to preserve query-count guarantees.
- Invoice payment timestamp displays DD.MM.YYYY HH:mm; date-only fields DD.MM.YYYY, no invented timezone conversion for LocalDateTime. Collection is assignment COLLECTED, separate from payment; preserve OPEN -> IN_PROGRESS -> COMPLETED -> COLLECTED and existing backend restrictions. Confirm each deliberate ADMIN/MANAGER status PATCH with assignmentId and status-only body, validate acknowledgement and verify with fresh GET; never replay a write automatically. Uncertain mutations stay blocked pending a confirming read; retain known rejection classification through failed reloads. Hide/cancel old session/route mutations, do not trap logout. The user accepted this new scope on 2026-12-14.

- 09.4.2 invoice list and navigation were manually accepted by the user on 2026-12-14. The user separately reports missing invoice information; clarify exact fields/view before extending it. This is not chapter 09.4 closure. Implemented scope: ADMIN/MANAGER menu and /invoices, existing GET pagination at size 10, page URL state, fresh detail and validated list-page return. Keep backend read roles, ascending ID sort and non-archived repository semantics unchanged. Validate metadata and rows before display; distinguish empty database from an empty later page, clear stale rows on page/session loss. Search, sorting controls, payment/cancel actions and PDF remain separate scope.

- 09.4.1 navigation and initial ADMIN/MANAGER UI access were approved; the read-only detail page, intake link and return navigation were manually accepted by the user on 2026-12-13. Backend invoice GETs currently allow authenticated internal roles and customer ownership-restricted reads; do not silently narrow them. Fresh detail data is distinct from an idempotent intake receipt: handle later revisions, other accepting employees, partial payments and cancelled invoices (balance zero does not imply paid). InvoiceResponseDto now includes dueDate and assignmentStatus; it still has no customerId. Do not reuse the intake confirmation validator unchanged.

- 09.3.4 integration closure was manually accepted by the user on 2026-12-13; chapter 09.3 is closed within its agreed scope. Next discuss 09.4 invoice read contract and navigation before implementation. Preserve the accepted intake contract and bounded session-owned command. Technical closure tests do not imply final user acceptance or live browser/backend end-to-end evidence. The three new app integration cases cover paid EXPRESS existing-customer intake, uncertain replay across navigation, and logout/relogin while submitting. Invoice detail/PDF and additional illustration registration remain separate scope.

- Additional photo-based motifs (2026-12-13) are prepared PNG assets only in frontend public/images/jobs/new-motifs, not registered keys. Keep the 34 existing mappings unchanged until integration. Do not infer prices, kg-package rules, or unclear garment identities from the supplied photo. Preserve historical V20; future key registration needs a new constraint migration.

- 09.3.3 saving was explicitly authorized, implemented and manually accepted by the user on 2026-12-13. This supersedes older statements that authorization is still required or current intake must remain read-only. Preserve the accepted 09.3.1/09.3.2 behavior before the explicit final confirmation.
- Intake saving sends one atomic assignment POST, never separate customer/account/invoice writes. Freeze the serialized body and cryptographic UUID per command. No automatic retries; retain the same body/key for deliberate replay. Prior uncertain persistence stays uncertain until a valid matching receipt is obtained; never unlock a new command from an unresolved attempt.
- Keep at most one session-owned in-memory submission across Angular route changes, including its pending HTTP request. Do not persist it across reload/logout or leak personal data/keys into URLs/storage/logs. Route cancellation does not establish rollback. Auth loss hides old state immediately and clears/cancels it without trapping logout.
- Success uses validated authoritative server IDs, receipt amounts and due date. Accept consistent server repricing, flag preview differences, and handle zero invoices as paid when the server does. Stored idempotency receipts describe the original command, not subsequent invoice edits. Full invoice detail/PDF requires its later scope.

- Chapter 08 is accepted and closed within its agreed internal employee-account scope. Preserve its account/employee ID distinctions, restricted creation roles, password/session rules and last-enabled-ADMIN protection. Role changes, password reset and account archiving require separately agreed scope.
- The current user requirement is intake-first: a new customer must be created atomically with their first assignment/invoice and automatic customer account; no customer self-registration or standalone customer-create UI. 09.1 now implements this through POST /api/assignments with exactly one of customerId or newCustomer. 09.1 was manually accepted by the user on 2026-12-11; distinguish user-reported acceptance from agent-observed checks.
- Proposed sequence is 09.1 atomic backend intake contract, 09.2 read catalogue, 09.3 intake form with existing/new customer, 09.4 invoice result, 09.5 assignment/status/payment, 09.6 customer login/owned views, 09.7 integration. 09.1 is accepted. 09.2 is fully implemented through the user-approved Leistungen menu and protected lazy /jobs route, and was manually accepted by the user on 2026-12-11. The user approved the intake menu and form sequence for 09.3.1. 09.3.1 including ADMIN illustration assignment was manually accepted by the user on 2026-12-12; later intake slices still require their own instruction. Defer 07.8.2 and broader customer administration; minimal customer lookup belongs to intake.
- The user approved 09.3 intake navigation, one-page form plus later review, ADMIN/MANAGER-only intake and fixed illustrations. 09.3.1 implements the user-approved Auftragsannahme menu and /assignments/create draft only; do not add order writes implicitly; the user separately authorized local payment choice and review in 09.3.2. 09.3.2 was explicitly authorized and implements validation/preview/priority/payment/review without saving; 09.3.3 saving is implemented and accepted; the user has now authorized 09.3.4 integration closure.
- 09.3.2 was manually accepted by the user on 2026-12-12 and stays strictly read-only for intake. Price preview must match backend positive HALF_UP per-line rounding, subtotal then 50% EXPRESS rounding, with BigInt cents/thousandths and existing amount limits. Never treat preview dates/prices or paid selection as stored server facts; no taxes/discounts/partial payments from the photo.
- Review requires complete current validation and is tied to session and draft fingerprint. Preserve editing values on Back; invalidate/hide review on changes/session loss. Include priority/payment in dirty checks; never trap logout or persist PII incidentally.
- ADMIN illustration assignment uses PATCH /api/jobs/{id}/illustration with only the key, under the existing job row-lock protocol; never resend old business fields for image-only changes. Keep UI preview/confirmation, session ownership, fresh GET and uncertain-write handling. No automatic retries; client cancellation does not prove rollback. Intake remains read-only in 09.3.1.
- Illustration keys are stable catalogue data, not inferred from names. Preserve V20/legacy POST GENERAL defaults and legacy PUT mapping retention. All image URLs must come from the local allowlist with neutral/error fallbacks. The supplied activity photo informs image subjects only; do not import its prices, tax, transport or payment rules without a separate requirement. Normal catalogue records require deliberate ADMIN key assignment; never silently remap them.
- Draft customer lookup must cancel/debounce/page and validate response/session ownership. No customer/assignment/account/invoice writes in 09.3.1. Dirty navigation must not trap logout/session invalidation; never persist drafts or secrets incidentally.
- All internal account roles (ADMIN, MANAGER, EMPLOYEE, ACCOUNTING) may read the catalogue; CUSTOMER/anonymous may not. Catalogue mutations remain ADMIN-only. Preserve the unpaginated JobResponse[] API contract. Keep the Leistungen menu and /jobs route aligned with ACCESS_POLICY.jobs and existing auth/role guards; 09.2 was accepted read-only; the user subsequently authorized ADMIN-only illustration assignment. No other catalogue write UI is implied.
- Preserve implemented 07.8.1 customer-list work and tests. Only its empty state was user-confirmed; populated-list manual acceptance remains open. Older standalone customer-create/resumption plans are superseded by the current intake-first proposal.
- Preserve atomic transactions, normalized-phone uniqueness and database lock ordering. Extend existing actor-scoped intake idempotency to cover new customer data. Never implement customer POST followed by assignment POST as an atomic substitute; do not blindly retry writes.
- Assignment intake already creates its invoice and provisions/reuses the CUSTOMER account transactionally. Never issue a second invoice POST from the frontend. Existing account restrictions must not be removed by later invoices. Prices and invoice snapshots remain server-authoritative.
- Customer login uses phone plus invoice number, not password registration. Current assignment writers are ADMIN/MANAGER with their own active employee identity; do not silently grant EMPLOYEE intake access. Preserve customer ownership checks.
- Preserve the legacy standalone customer POST and pre-existing customers for compatibility. New intake reuses CustomerCreateDto validation/normalization and rejects duplicates with 409; do not auto-merge or overwrite profiles. Existing-customer intake and PUT contracts remain compatible.
- New-customer intake requires a UUID Idempotency-Key. Keep legacy existing-customer fingerprints stable. The outer transaction includes customer, account, order, invoice, optional payment and idempotency record; no separate frontend customer POST.
- Intake lock order is database idempotency stripe -> global phone guard for a new customer -> customer -> employee -> new assignment/invoice. Never acquire the global phone guard after owner locks. Refresh the accepting employee under its database lock before validating employment; the actor account may have eagerly loaded stale state. Preserve database constraints and existing ADMIN guard ordering.
- Treat translated pessimistic-lock/deadlock conflicts as 409 with rollback; never blindly retry writes or promise universal deadlock freedom. Concurrency tests must demonstrate real PostgreSQL overlap, bounded waits and fixture/worker cleanup.

## Angular architecture

- Retain standalone components, reactive forms, OnPush for new feature components, Signals/computed for UI state, RxJS for HTTP, and the existing service/model/fixture structure. Do not introduce frameworks, dependencies, global caches, or broad refactors without a concrete need.
- Reuse `auth.service.ts`, `roleGuard`, `ACCESS_POLICY`, `hasAllowedRole`, the existing interceptor, and shared employee form validation. Backend authorization remains authoritative.
- JWT and current user are currently held in memory. Reload/new-tab login behavior is intentional; do not introduce persistence or refresh as an incidental fix. The user explicitly declined login return-URL navigation; interaction within the authenticated application is sufficient.
- Observe dynamic route parameters reactively. Validate IDs as positive safe integers before requests; handle reused component instances and rapid route changes with cancellation.
- Keep load and mutation states explicit. On route, identity, permission, or session changes, hide old details and discard drafts/results that no longer belong to the current context. Dispose subscriptions on Destroy. Check response ownership even when cancellation is present.
- Match actual backend DTOs and verbs. PUT sends all five profile fields; optional blank values become null. Status PATCH sends only employmentStatus. Administrative details come from administrative endpoints.

## ADMIN access and archiving

- Self-archiving is forbidden. Identify the current employee with `CurrentUser.employeeId`, never accountId. Unknown employee identity must not enable archiving. Enforce checks in action handlers as well as the template.
- Preserve the backend rule that at least one enabled ADMIN must remain. Frontend role checks or counts cannot replace the transactional backend guard. Handle its HTTP 409 rejection without logging out or reporting success.
- Employment status, account status, and archive state are distinct. Reactivating employment does not imply removing an account restriction.
- Require explicit confirmation for status changes and archiving. Dirty drafts and concurrent write actions must not be silently discarded or submitted together.
- Archiving is soft archive via the existing service DELETE, not physical deletion. Report success only after the expected server acknowledgement; return through Angular RouterLink to a freshly loaded list. Never infer administrative details from a short mutation response.
- Do not automatically retry writes. Network/server errors may leave persistence uncertain; explain how to verify the stored state. Unsubscribing does not guarantee rollback.

## Verification

- Shipped Postman environment templates must contain no real credentials/tokens. Preserve saved request bodies and idempotency keys across uncertain writes; never regenerate them automatically. Distinguish script/fixture validation from actual API/Postman acceptance.
- Establish the baseline before behavioral changes. Run focused tests, full regression, both TypeScript checks, and the production build for completed application changes. Use actual results, not expected counts.
- Commands from this directory: `npm test -- --watch=false`, `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.app.json`, `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.spec.json`, `npm run build`.
- Test DOM interactions and request contracts, including roles, confirmation/cancel, duplicate actions, failures, stale responses, route/session changes, and cleanup. Keep HTTP cleanup exception-safe.
- If performing a mutation experiment, change one behavior at a time, verify a relevant assertion fails, restore the original code, and finish with regression. A failed mutation run is not the final test result.
- Provide a small manual acceptance checklist using synthetic data. Do not claim browser acceptance, a commit, a deployment, or migration on the normal database unless observed or explicitly reported by the user.

## Documentation review

Invoice-list review: both context/AGENTS, README/HELP and invoice/API guides synchronized. Server payment predicates, ownership and UI search/pagination/return flows verified by new tests; actual results in context.md, manual design acceptance pending. No application DB writes or commit.


Invoice detail design review: both contexts/AGENTS and README/HELP plus invoice guides updated. Existing financial/security tests retained, focus/navigation integration check added. Actual results in context.md, manual design approval pending, backend unchanged, no commit.


Intake layout review: both contexts/AGENTS and README/HELP plus intake guide updated; guarded search/quantity behavior covered. Current checks in context.md, visual approval pending, backend unchanged and no commit.


Logo selection review: conservative original for regular web views, complet original only for kiosk; dimensions verified, both context/AGENTS and README/HELP synchronized. Validation in context.md, visual acceptance pending, no backend/PDF change or commit.


Employee kiosk separation review: both contexts/AGENTS, README/HELP and completion guide updated; functional wake/idle/customer-separation tests added. Actual checks in context.md, manual acceptance pending, backend unchanged, no commit.


Login layout review: confirmed typography/spacing implemented; both contexts/AGENTS and README/HELP maintained. Actual checks in context.md, visual acceptance pending, no backend change or commit.


Login title review: single dark-blue Login heading replaces JobFlow/Mitarbeiter-Login; logo and authentication unchanged. Kiosk customer-entry removal is only a recommendation, not implemented. Both contexts/AGENTS and README/HELP updated, checks in context.md, visual approval pending, no commit.


Order overview review: both context/AGENTS plus README/HELP updated; dedicated template/styles and search/refresh integration verification. Current checks in context.md, visual approval pending, no backend change or commit.


Round-logo review: shared site-logo uses50% border radius for the current square v1 asset. Both contexts/AGENTS and README/HELP updated; validation in context.md, visual approval pending. Original asset unchanged, no backend change or commit.


Logo variant review: v1 activated on all web shells with verified square dimensions; previous file retained. Both contexts/AGENTS and README/HELP updated; current checks in context.md, visual selection pending, no backend/PDF change or commit.


Logo review: original asset copied unchanged; all web-route shells covered. Both contexts/AGENTS and README/HELP updated; validation in context.md, manual visual acceptance pending, backend/PDF unchanged, no commit.


Catalogue form review: both contexts/AGENTS and README/HELP updated for approved layout implementation. Actual validation in context.md; no backend change or commit.


Image-editor alignment review: image above select, common constrained width, equal two-column Save/Cancel grid. Keep all outer edges aligned, including narrow screens. Both contexts/AGENTS and README/HELP updated, validation in context.md; visual approval pending, no backend change or commit.


Image-selection refinement: hide visible Motiv label while retaining accessible naming; compact blue native select and equal-size Save/Cancel with short German labels. Both contexts/AGENTS and README/HELP synchronized; actual checks in context.md, visual approval pending. No backend behavior change or commit.


Image-editor design review: compact preview beside selection and small actions, stacked on narrow screens. Both contexts/AGENTS plus README/HELP updated. Preserve existing permissions and uncertain-write behavior; actual validation in context.md, visual acceptance pending, no commit.


Review2026-12-15, directory tables: catalogue approval recorded; spacing/alignment transferred to employee/account/customer lists via shared opt-in CSS, with redundant local table rules removed. Both contexts/AGENTS and README/HELP synchronized. Actual checks in context.md; manual design approval pending, backend unchanged, no commit.


Review2026-12-15, catalogue table: accepted Edit appearance recorded; both context/AGENTS and README/HELP updated for spacing/alignment. Test/build evidence in context.md, manual table design approval pending. Backend unchanged and not retested for styling; no staging/commit.


Review2026-12-15, Edit link appearance: accepted column placement recorded and new decorative/underline/focus treatment documented in both context/AGENTS and README/HELP. Actual checks in context.md; manual appearance approval pending, backend unchanged, no commit.


Review2026-12-15: recorded accepted illustration placement and separate edit-action column in both context/AGENTS plus README/HELP. Existing role-parametrized catalogue assertions updated; actual validation results in context.md. New placement awaits user visual approval; backend unchanged, no commit.


Review2026-12-15, catalogue illustration action: keep the assignment button compact and secondary, below the name beside the image in normal flow. Both contexts/AGENTS and README/HELP updated; current validation in context.md, visual approval pending. No backend behavior change or commit.


Design review2026-12-15: both contexts/AGENTS and README/HELP updated for link/navigation styling. Frontend check results belong in context.md; backend code remains unchanged and was not retested for this styling step. Visual approval pending; no commit.


Latest completion review2026-12-15: both context/AGENTS, README/HELP, affected payment/invoice/intake/API/Postman guides and illustration notes synchronized. Actual complete test/build results are in context.md. Manual full-app acceptance is open; no normal DB writes, real provider/delivery/printer actions, staging or commits. Font documentation/license reviewed and unchanged.


Review 2026-12-15: recorded confirmed timeout/manual communication, broad module work and intermediate verification in both contexts. Full regression and manual overall acceptance remain pending. No staging/commit.


Latest review: 2026-12-15, user explicitly accepted09.5.3 after reporting correct behavior. Updated both contexts/AGENTS, README/HELP and affected invoice/payment documentation. Documentation-only acceptance update, no repeated tests; last actual results in context.md. Scoped English Git commands provided for user execution; no agent staging/commit. Preserve illustration assets/README and ignored HELP. Proposed next09.5.4 reversal/refund UI still requires its own instruction.

Housekeeping (2026-12-12): removed only the user-identified accidental untracked file with a trailing dot from the frontend root; verified absence. No application changes, tests, staging or commit.

Documentation review 2026-12-15: invoice-list implementation and final successful frontend/backend verification recorded in both contexts; README/HELP and invoice/API guides synchronized. Backend restart required for payment filter; manual visual acceptance pending. No staging or commit.

Documentation review 2026-12-15: user accepted invoice-list appearance and behavior; both contexts updated. Latest acceptance supersedes historical pending notes. Proposed next design area is assignment detail, starting with a proposal; no implementation authorized yet. Documentation-only change, no repeated tests or commit.

Assignment-detail documentation review: both contexts/AGENTS and README/HELP synchronized for approved design implementation. Actual checks belong in context; no backend behavior change, normal DB mutation or commit.

Documentation review 2026-12-15: user accepted assignment-detail appearance and behavior; both contexts updated. This acceptance supersedes earlier pending notes. Next proposed design area is customer detail, starting with a concrete proposal, without implementation authorization yet. Documentation-only update; no repeated tests, staging or commit.

Customer-detail documentation review: both contexts/AGENTS and README/HELP synchronized for approved design; final validation belongs in contexts. Existing customer phone workflow and self-profile restrictions preserved; backend unchanged, no normal DB mutation or commit.

Documentation review 2026-12-15: user accepted customer-detail appearance and behavior; both contexts updated. This acceptance supersedes earlier pending notes. Next proposed design area is the internal dashboard, starting with a concrete proposal; no new implementation authorized. Documentation-only update without repeated tests, staging or commit.

Dashboard documentation review: both contexts/AGENTS, README/HELP and completion guide synchronized for approved layout. Actual validation in contexts; explicit totals loading and role/session boundaries preserved. No backend change, normal DB mutation or commit.

Documentation review 2026-12-15: user accepted dashboard appearance and behavior; both contexts updated. This acceptance supersedes historical pending dashboard notes. Next proposed design area is the archive, starting with a concrete proposal; no new implementation authorized. Documentation-only update, no repeated tests, staging or commit.

Customer-list design documentation review: both contexts/AGENTS, README/HELP and completion guide synchronized. Existing list tests adapted and search/paging/refresh DOM coverage added; actual validation in contexts. Backend unchanged, no normal DB mutation or commit.

Documentation review 2026-12-15: user accepted customer-directory appearance and behavior; both contexts updated. This acceptance supersedes historical pending customer-list design notes. Next proposed area is archive, starting with a concrete proposal; no new implementation authorized. Documentation-only update without repeated tests, staging or commit.

Archive design documentation review: both contexts/AGENTS, README/HELP and completion guide synchronized; history-close cancellation/role tests added and verified-restoration regression retained. Actual results in contexts. Backend unchanged, no normal DB mutation, staging or commit.

Documentation review 2026-12-15: user accepted archive appearance and behavior; both contexts updated. This acceptance supersedes historical pending archive-design notes. Next proposed area is employee/account forms, starting with an employee-edit design proposal; no new implementation authorized. Documentation-only update without repeated tests, staging or commit.

Employee-edit design documentation review: both contexts/AGENTS, README/HELP and completion guide synchronized. Existing employee regression retained; DOM check added for separate archive confirmation/cancel without profile submission. Actual results in contexts; backend unchanged, no normal DB mutation, staging or commit.

Documentation review 2026-12-15: user accepted employee-edit appearance and behavior; both contexts updated. This acceptance supersedes historical pending employee-edit design notes. Next proposed area is employee-account creation, starting with a concrete design proposal; no new implementation authorized. Documentation-only update, no repeated tests, staging or commit.

Account-create design documentation review: both contexts/AGENTS, README/HELP and completion guide synchronized. DOM check added for separate candidate selection, manager command, password clearing and success navigation; existing security regression retained. Actual results in contexts. Backend unchanged, no normal DB mutation, staging or commit.

Documentation review 2026-12-15: user accepted employee-account creation appearance and behavior; both contexts updated. This acceptance supersedes historical pending account-create design notes. Next proposed area is account permissions/administrative actions, starting with a concrete proposal; no new implementation authorized. Documentation-only update, no repeated tests, staging or commit.

Account-permissions design documentation review: both contexts/AGENTS, README/HELP and completion guide synchronized. Uncertain-write verification DOM coverage added; existing grant/archive regressions retained. Actual results in contexts. Backend unchanged, no normal DB mutation, staging or commit.

Documentation review 2026-12-15: user accepted account-permissions appearance and behavior; both contexts updated. This acceptance supersedes historical pending account-permissions design notes. Next proposed area is employee creation, starting with a concrete design proposal; no new implementation authorized. Documentation-only update, no repeated tests, staging or commit.

Employee-create design documentation review: both contexts/AGENTS, README/HELP and completion guide synchronized. Template/style-only change; existing employee/workflow regression retained without new presentation-only tests. Actual validation in contexts. Backend unchanged, no normal DB mutation, staging or commit.

Documentation review 2026-12-15: user accepted employee-create appearance and behavior; both contexts updated. This acceptance supersedes historical pending employee-create design notes. Next proposed area is account-list search/filter/status actions, starting with a concrete design proposal; no new implementation authorized. Documentation-only update, no repeated tests, staging or commit.

Account-list design documentation review: both contexts/AGENTS, README/HELP and completion guide synchronized. Existing directory/status/search workflow tests adapted to semantic badges and grouped columns, without changing command assertions. Actual validation in contexts; backend unchanged, no normal DB mutation, staging or commit.

Documentation review 2026-12-15: user accepted account-directory appearance and behavior; both contexts updated. This acceptance supersedes historical pending account-list design notes. Next proposed area is employee directory presentation, starting with a concrete proposal; no new implementation authorized. Documentation-only update, no repeated tests, staging or commit.

Employee-directory design documentation review: both contexts/AGENTS, README/HELP and completion guide synchronized. Existing role/search/paging workflow tests adapted, basic view explicitly checks absent private-detail selectors. Actual verification in contexts. Backend unchanged, no normal DB mutation, staging or commit.

Final employee-directory review 2026-12-16: successful frontend regression/TypeScript/build results recorded in both contexts. Manual design acceptance remains pending; backend unchanged, no commit.

Documentation review 2026-12-16: user accepted employee-directory appearance and behavior; both contexts updated. This acceptance supersedes historical pending employee-list design notes. Next proposed area is the separate customer portal order overview, starting with a concrete proposal; no new implementation authorized. Documentation-only update, no repeated tests, staging or commit.

Customer-portal design documentation review 2026-12-16: both contexts/AGENTS, README/HELP and completion guide synchronized. Collection/invoice navigation and paging/refresh integration checks added; existing ownership regressions retained. Actual results in contexts. Backend unchanged, no normal DB mutation, staging or commit.

Documentation review 2026-12-16: user accepted customer portal appearance. New priority is sidebar/header design with auth/role icons, followed by French/English/German/Wolof internationalization. Begin with concrete shell design proposal; implementation pending. Preserve role/session/customer-kiosk boundaries. Both contexts updated, no repeated tests or commit.

Shell design documentation review 2026-12-16: both contexts/AGENTS, README/HELP and completion guide synchronized. Menu/focus/role/lock tests added; logout selectors made explicit across existing workflows. Actual results in contexts, visual review pending. No backend change, normal DB mutation, staging or commit.

Logo-link review 2026-12-16: shared header logo links to internal dashboard or customer portal with accessible naming; preserve native RouterLink/leave guards. Both contexts and README/HELP updated, actual verification in contexts. No backend change or commit.

Internationalization review 2026-12-16: both contexts/AGENTS, README/HELP, completion guide and migration/Wolof reports synchronized. Default French/user order recorded, first-slice keys and pending Wolof tracked. Actual verification in contexts; manual wording review pending. No backend/API/migration change, real DB mutation, staging or commit.

Management i18n review 2026-12-16: both contexts/AGENTS, README/HELP, completion/migration guides and Wolof report/CSV synchronized. Actual successful tests/build recorded in contexts; first slice accepted, new management/flags/currency slice awaits manual review. No backend/API/migration change, real DB mutation, staging or commit.

Catalogue/intake i18n review 2026-12-16: both contexts/AGENTS, README/HELP, completion/migration guides and Wolof report/CSV synchronized. Prior management slice accepted; new slice awaits manual review. Actual verification in contexts. No backend/API/migration change, real DB mutation, staging or commit.

Order/invoice i18n review 2026-12-16: both contexts/AGENTS, README/HELP, completion/integration/payment/sharing/migration guides and Wolof report/CSV synchronized. Catalogue/intake accepted; new slice awaits manual review. Actual checks in contexts. Backend/API/DB unchanged; no staging or commit.

Portal/archive and employee-read-only review 2026-12-16: both contexts/AGENTS, README/HELP, completion/API/role and Wolof/migration reports synchronized. Previous invoice/order slice accepted; new slice and security correction await manual review. Actual test results in contexts. No normal DB mutation, applied-migration edit, staging or commit.

Acceptance review 2026-12-16: portal/archive and EMPLOYEE read-only correction manually accepted. Both contexts/AGENTS and affected README/HELP/completion/migration/API guides synchronized. Documentation-only change; no repeated application tests, staging or commit. Next review is proposed, not yet authorized.

Wolof workbook documentation review: both contexts/AGENTS, README/HELP, migration guide and Wolof report synchronized for the requested30-term XLSX. Saved workbook reopened, inputs/counts/filters/freeze/no-protection and previews checked. No application tests repeated, app/API/DB change, staging or commit.

Whole-app acceptance/PDF-permission review 2026-12-17: both contexts/AGENTS, README/HELP, receipt/integration/migration and acceptance guides synchronized. Wolof paused; manual Block1 pending and finance follows explicit whole-app acceptance. Actual frontend checks in contexts; backend unchanged. No real DB/provider/print operation, staging or commit.

Manual acceptance review 2026-12-17: user explicitly passed Block1 (EMPLOYEE read/notify without PDF). Both contexts/AGENTS and README/HELP/protocol synchronized. Block2 underway, all its cases pending user feedback; overall acceptance remains open. Documentation-only, no repeated tests or commit.

Order-role review 2026-12-17: both contexts/AGENTS, README/HELP, API/receipt/intake/acceptance/Postman guides synchronized for ADMIN-only existing-order management. R-A manual retest pending; actual automated results in contexts. No applied-migration edit, normal DB mutation, staging or commit.


Documentation review 2026-12-17: Nutzer bestätigt Block 2 bestanden und die Rollen-Nachprüfung: ADMIN kann den offenen Auftrag ändern/speichern; MANAGER kann Aufträge nur erstellen/lesen. Block 3 (Mitarbeiter, Konten und Berechtigungen) ist der nächste manuelle Schritt und noch offen. Separater Kundenlogin lokal: http://localhost:4200/customer/login (vorher abmelden oder separates privates Browserfenster). Block 1 und 2 akzeptiert; Gesamtabnahme, Finanz und Wolof bleiben offen. Keine neuen Anwendungstests bei dieser reinen Dokumentationspflege; letzter Stand 1354 Frontend-Tests, TypeScript/Build und 513 Backend-Tests erfolgreich. Kein Staging/Commit.


Documentation review 2026-12-17: preserve /customer/login during initial navigation; App global logout redirect must react only to loss of an existing session. Initial route authorization remains enforced by guards. User customer-login retest pending; both contexts updated. No backend change or commit.


Documentation review 2026-12-17: user passed direct customer-login retest. Customer and staff login share shared/ui/login.scss; preserve separate customer credentials and exclude the staff-login link from the customer form per user request. Visual acceptance pending; both contexts updated; no backend change or commit.


Documentation review 2026-12-17: user accepted customer-login appearance and functionality. Proceed with manual B3-01 employee then account creation as ADMIN; Block3 and overall acceptance remain pending. Both contexts/protocol and README/HELP synchronized; documentation only, no tests repeated or commit.


Documentation review 2026-12-17: user passed B3-01 employee/account creation and read/notify-only login. B3-02 account-status/login retest is next and remains pending. Both contexts/protocol/README/HELP updated; documentation only, no repeated tests or commit.


Documentation review 2026-12-17: B3-02 user-accepted (BLOCKED/DISABLED deny login, ACTIVE restores). B3-03 self-archive/last-enabled-admin protection pending; do not require disabling other administrators just to prepare the manual test. Both contexts/protocol/README/HELP updated; no repeated tests or commit.


Documentation review 2026-12-17: user passed B3-03 self-archive and last-enabled-admin safeguards. Next B3-04 optional manager customer-phone decisions; EMPLOYEE remains read-only and cannot receive this permission. Both contexts/protocol/README/HELP updated; no repeated tests or commit.


Documentation review 2026-12-17: user passed B3-04 manager phone-permission grant/revoke and employee read-only. B3-05 pending; full navigation clears in-memory auth, so login redirect alone is not evidence of role-guard enforcement. Both contexts/protocol/README/HELP updated; no repeated tests or commit.


Documentation review 2026-12-17: user passed B3-05 and all Block3. Order intake remains allowed for ADMIN/MANAGER only; employee/accounting remain read-only as defined. Next B4-01 catalogue fixtures, pending; both contexts/protocol/README/HELP updated. Documentation only, no new tests or commit.


Documentation review 2026-12-17: B4-01 user-accepted. Catalogue saves navigate to /jobs only after verified success; uncertain writes remain on editor. Integration regression updated, results in contexts. Next B4-02 illustration-only change pending; no backend change or commit.


Documentation review 2026-12-17: B4-02 illustration-only change and post-save return to catalogue accepted by user. Next B4-03 search/pagination/refresh pending; insufficient rows mean pagination not checked. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review 2026-12-18: B4-03 user accepted existing functions, with absent catalogue search and submit-only customer search explicitly recorded as open UX improvements. Do not claim live/catalogue search implemented or accepted. B4-04 profile changes pending; both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: user explicitly passed B4-04 profile persistence, immutable invoice snapshots and employee read-only. Catalogue search absent and customer search submit-only remain unimplemented UX improvements. B4-05 phone-change lifecycle pending. Both contexts/protocol/README/HELP synchronized; documentation only, no new tests or commit.


Documentation review 2026-12-18: automatic customer search (300ms, switchMap cancellation) and local full-catalogue name/description search implemented, manual acceptance pending. B4-05 remains open after user clarified both login attempts fail with HTTP429; do not weaken rate limiting or infer invalid credentials. Customer login now distinguishes429. Actual verification in both contexts; README/HELP/protocol synchronized; no commit.


Documentation review: user accepted both search improvements and B4-05 new-phone login after rate-limit expiry. Block4 fully user-accepted; next B5-01 intake validation, pending. Historical pending search/login notes superseded. Both contexts/protocol/README/HELP synchronized; documentation only, no repeated tests or commit.


Documentation review: user passed B5-01 validation with no created records and reconfirmed Block4 including customer sign-in. Next B5-02 NORMAL unpaid2500 f preview; retain draft, no final creation until B5-04. Both contexts/protocol/README/HELP updated; documentation only, no repeated tests or commit.


Documentation review: user passed B5-02 amounts/customer/services/actor/due date with draft still open. Next B5-03 back/edit/preview and language switch without reload, restore2500 f fixture before B5-04. No final submission yet. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B5-03 user-accepted, restored2500 f draft remains open. B5-04 final intake confirmation and duplicate prevention next; uncertain result requires checking persisted state, not a fresh submission. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: user passed B5-04 exactly-once customer/account/order/invoice creation, amounts correct and unpaid. Next B5-05 reuse existing customer/account for another order; preserve original2500 f unpaid invoice for Block6. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B5-05 user-accepted existing customer/account reuse and new order/invoice, original unpaid invoice preserved. Next B5-06 separate EXPRESS preview3750 f with50% surcharge; Block5 pending. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: user passed B5-06 EXPRESS and all Block5, original2500 f invoice unpaid. Next B6-01 simulated600 f CASH payment on original NORMAL invoice; expect600 f paid/1900 f balance and one journal entry. Block6/overall pending; both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B6-01 user-accepted single600 f CASH payment with correct actor/time and1900 f balance. Next B6-02 additional400 f WAVE on same invoice, expect1000 f paid/1500 f balance; retain entry ID for B6-03. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B6-02 user-accepted400 f WAVE,1000 f paid/1500 f balance and separate payments. Next B6-03 full reversal of only400 f WAVE as test erroneous booking, preserving originals; expect600 f paid/1900 f balance. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B6-03 user reports disabled correction buttons. Verified payment results require explicit acknowledgement before next operation; Further payment preparation only acknowledges, does not book. Do not clear uncertain submissions. B6-03 pending, both contexts/protocol/README/HELP updated; no code/tests/commit.


Documentation review: B6-03 user-accepted reversal and immutable journal; disabled-button retest resolved. Next B6-04 simulated100 f CASH refund against original600 f CASH payment on active invoice:2400 f total,100 f reduction,500 f net paid,1900 f balance. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B6-04 user-accepted100 f refund,2400 f total/500 f net paid/1900 f balance and retained journal. Next B6-05 simulated1900 f ORANGE_MONEY remainder payment:2400 f paid, zero balance, paid status and formatted paid timestamp. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B6-05 user-accepted paid invoice/timestamp/journal. B6-06 invalid input checks next on separate unpaid fixture; preserve paid invoice. User requests better journal button layout; concrete proposal pending, no UI implementation yet. Both contexts/protocol/README/HELP updated; no tests repeated or commit.


Documentation review: B6-06 user-accepted. Approved journal layout implemented with separate icon actions and form footer; errors visibly highlighted and uncertain results distinguished. Result-close acknowledgement retains existing security/idempotency/uncertain-write guards.1358 frontend tests passed, final checks in contexts. Visual acceptance and B6-07 pending; both contexts/protocol/README/HELP updated, no backend change or commit.


Documentation review: journal design/error presentation user-accepted. B6-07 pending: two independently authenticated views of same unpaid invoice, reject stale payment confirmation without automatic retries, then explicitly reload and verify journal. Preserve paid fixture. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: user passed B6-07 stale-payment rejection; Block6 complete. Next B7-01 ADMIN status workflow. User requests centered app-styled confirmation dialogs; design proposal pending implementation, preserve post-dialog session/current-state/idempotency guards. Both contexts/protocol/README/HELP updated; documentation only, no new tests or commit.


Documentation review 2026-12-18: approved centered confirmation dialogs implemented across former window.confirm entry points. Use ConfirmationService and observable route decisions; never treat pending decisions as booleans, write before consent, or drop post-dialog session/current-resource guards. Preserve native beforeunload where required.1368 frontend tests passed; actual final checks in contexts. Dialog visual acceptance/B7-01 pending; no backend change, migration or commit. Both contexts/protocol/README/HELP/dialog guide synchronized.


Documentation review: user accepted centered dialogs and B7-01 status workflow with unchanged2400 f paid/zero balance. Next B7-02 ADMIN cancellation of separate OPEN1000 f test order with600 f paid: remaining400 f waived, no automatic refund or paid-status inference. Both contexts/protocol/README/HELP/dialog guide synchronized; no new tests or commit.


Documentation review: B7-02 user-accepted cancellation,600 f paid/zero balance/no automatic refund. Next B7-03 simulated full600 f CASH refund against original payment on cancelled invoice; expect zero net paid/zero balance and payments still prohibited. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B7-03 user-accepted600 f cancellation refund with zero net/balance and new payments blocked. Next B7-04 bon80/A6 PDFs on regular paid invoice, verify amounts/dates/actor/line readability; employee PDF restriction preserved. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B7-04 user-accepted both PDF formats/content. Next B7-05 invalidate prepared PDF after language or invoice changes; explicitly regenerate. Use separate500 f fixture for100 f extra simulated payment, expect200 f paid/300 f balance; preserve paid original. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B7-05 user-accepted PDF invalidation and fresh200 f paid/300 f balance. Next B7-06 separate text drafts/device sharing and PDF file sharing, verify cancel/no delivery claim. Device availability must be reported honestly; test recipients only. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B7-06 user-accepted separate text/PDF sharing and no delivery claim after cancellation. Next B7-07 deliberate paper fallback and small-format PDF print preview at100%; actual print only if supported paper/device, otherwise untested. Employee restrictions retained. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: user passed B7-07 paper option/A6 preview and employee denial; physical print explicitly not tested. Block7 app checks accepted with hardware check outstanding. Next B8-01 own-customer portal login/data boundaries pending. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B8-01 user-accepted own-only portal. B8-02 pending: same CUSTOMER bearer reads own invoice, denies known second test customer invoice, own remains accessible. Browser reload login redirect is not ownership proof; use explicit authenticated API comparison. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B8-02 user-accepted own invoice access/foreign denial/own PDF. Next B8-03 customer self-profile persistence and pending phone request; no self-approval and no immediate phone change. Both contexts/protocol/README/HELP updated; documentation only, no new tests or commit.


Documentation review: B8-03 user-accepted self profile and pending phone request without self-approval. B8-04 archive/history/restore next: reject unpaid active fixture, archive/restore cancelled-refunded pair together, preserve IDs/status/journal and available owners. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: user approved B8-04 archive/history/restore. Next B8-05 employee customer-archive read-only, no restore/other types. Empty archives do not prove row-history access; reload login redirect does not prove role denial, use authenticated comparison when needed. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B8-05 user-accepted after CUSTOMER/EMPLOYEE clarification; preserve customer no-archive and employee customer-archive read-only rules. Next B8-06 ADMIN jobs archive URL/selection/page/history preservation during language switch, pending. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B8-06 and Block8 user-accepted. Next B9-01 FR/EN/DE consistency and persisted language across reload, with expected reauthentication and no unsaved draft. Business data/date conventions/currency retained. Overall pending; physical print untested. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B9-01 user-accepted FR/EN/DE/persisted language/date/currency. Next B9-02 visible Wolof-pending notice and French fallback; no approved Wolof translations implied. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B9-02 user-accepted Wolof notice/French fallback/functionality, not completed Wolof translation. Next B9-03 narrow viewport/keyboard/focus/modal cancellation, no unnecessary writes. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review: B9-03 user-accepted responsive/keyboard/modal focus/Escape. Next B9-04 language switch preserves draft and uncertain-write state without automatic POST. Use separate controlled test fixture; unresolved commands require explicit inspect/replay of same command, never fresh writes. Both contexts/protocol/README/HELP updated; no new tests or commit.


Documentation review 2026-12-18: user passed B9-04 and requested closure; functional app acceptance Blocks1–9 complete. Expected uncertainty messages are not a new defect; pending command resolution not inferred. Physical print remains untested and full Wolof/finance pending. Both contexts/AGENTS/README/HELP/protocol synchronized; no new tests, staging, commit or deployment.


Documentation review 2026-12-18: finance requirements/sequence drafted on user request; linked plan and both contexts/AGENTS/README/HELP updated. Roles/payroll/recurring-cost questions pending; do not infer answers. No finance code, migration, new tests or commit; app acceptance/exclusions preserved.


Documentation review: finance choice replies mapped2/1/1 as ADMIN-only, monthly salary with advances/partial payouts, manual expenses/fixed-cost suggestions. Plans and both contexts/AGENTS/README/HELP updated. Business-calendar/revenue-attribution questions pending. Planning only; no code, new tests or commit.


Documentation review: user confirmed Dakar calendar and deferred profit in favor of initial payment surplus. Plans/10.6/both contexts/AGENTS/README/HELP updated. Existing ADMIN-only/monthly payroll/manual-cost choices retained. Planning only, no new tests/code/commit.


Documentation review:10.1 model/date/reversal/history contract drafted; latest user correction requests immediate cash-basis profit display at each payment, superseding deferred-profit wording. Source journal retained, migration opening balances separately classified, salary paid once. Reversal-period and expense-backdating questions pending. Both plans/contexts/AGENTS/README/HELP synchronized; no code/migration/new tests/commit.


Documentation review: user selected original-period reversal correction and no backdating for new payouts.10.1 contract and both plans/context/AGENTS/README/HELP updated; cash-based profit at each payment retained. Model review still pending; no code/tests/commit.


Documentation review 2026-12-18:10.1 approved and10.2 read-only ADMIN income implemented.1387 frontend/524 backend tests passed; TypeScript/build passed, actual details in contexts. Both contexts/AGENTS/README/HELP/plans/API/manual protocol synchronized. Backend restart and manual10.2 acceptance required. No migrations/normal-DBwrites/staging/commit.


Documentation review 2026-12-18:10.2 user-accepted,10.3 manual expenses plus compact invoice links implemented; supplier refund rule explicitly confirmed.543 backend/1412 frontend tests passed, TypeScript/build successful with pako only. New expense translations lazy-loaded; no budget increases. Both contexts/AGENTS/README/HELP/plans/API/I18n/manual docs synchronized. User backend restart appliesV25; agent touched only isolated testDB.10.3 manual acceptance pending; no staging/commit.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt Lieferantenerstattung bei stornierter Ausgabe: netto ausgezahlt und Rest 0 f, Status bleibt storniert, Finanzübersicht stimmt. Keine pauschale Freigabe aller übrigen Fälle. Nächster manueller Schritt: separater unberührter 200-f-Auszahlungseintrag auf neuer 500-f-Testausgabe als Fehlbuchung vollständig zurücknehmen; keine weiteren Tests ausgeführt.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt vollständige Fehlbuchungsrücknahme: netto ausgezahlt 0 f, Rest 500 f, Original und Rücknahme im Journal, zweite Rücknahme gesperrt, Finanzübersicht korrekt. Nächster manueller Schritt: ungültige Auszahlung/Erstattung und Pflichtgrund prüfen; übrige Abnahme bleibt offen. Dokumentationsänderung ohne erneuten Testlauf.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt ungültige Auszahlungen verhindert; netto 0 f, Rest 500 f, Journal und Finanzübersicht unverändert. Nutzer möchte aktuellen Gesamtimplementierungsstand versionieren; Git-Befehle für separaten Zwischenstand-Commit je Repository bereitgestellt, kein Commit durch Agenten. Beide Repositories stehen auf master und enthalten auch frühere App-/Design-/I18n-Änderungen; Snapshot umfasst diese, nicht nur 10.3. Nächster manueller Fall: veralteten Ausgabenstand in zwei Ansichten ablehnen. Gesamtabnahme 10.3 weiterhin offen; keine neuen Anwendungstests bei Dokumentationsänderung.

Documentation review: Teilabnahme 10.3: Nutzer meldet Zwischenstand committet (keine Commit-IDs durch Agenten geprüft). Veralteter Ausgabenstand korrekt abgelehnt; nach Neuladen netto 100 f, Rest 400 f, keine doppelte Buchung. Nächster manueller Schritt: Rollenprüfung Finanz-/Ausgabenbereich für MANAGER, ACCOUNTING, EMPLOYEE und CUSTOMER. Gesamtabnahme 10.3 weiter offen. Nur Dokumentation geändert, kein erneuter Anwendungstest.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt Rollenprüfung bestanden. MANAGER, ACCOUNTING, EMPLOYEE und CUSTOMER haben keinen Finanz-/Ausgabenzugriff; API liefert 403. ADMIN kann Finanzen und Ausgaben öffnen. Nächster manueller Schritt: Ausgabenliste Suche, Statusfilter, Aktualisierung und ggf. Seitenwechsel. Gesamtabnahme 10.3 weiter offen; keine neuen Anwendungstests bei Dokumentationspflege.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt Ausgabenlistensuche, Statusfilter und Aktualisieren korrekt; Beträge und Journal unverändert. Seitenwechsel mangels weiterer Seiten ausdrücklich NICHT GEPRÜFT. Nächster manueller Schritt: Sprachwechsel mit erhaltenen Formulareingaben, Wolof-Fallback, schmale Darstellung und Tastaturbedienung im Ausgabenbereich. Gesamtabnahme weiter offen; keine Anwendungstests für Dokumentationspflege.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt Sprachwechsel, schmale Ansicht und Tastaturbedienung korrekt. Eingaben bleiben erhalten, nichts gespeichert. Nächster manueller Schritt: Beschreibung einer bestehenden Ausgabe mit Pflichtgrund ändern und Änderungsverlauf sowie unveränderte Beträge/Journal prüfen. Gesamtabnahme weiter offen; Seitenwechsel nicht geprüft. Keine Anwendungstests für Dokumentationspflege.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt Beschreibungsänderung gespeichert, Pflichtgrund geprüft, Änderungsverlauf korrekt; Beträge, Zahlungsjournal und Finanzübersicht unverändert. Nächster manueller Schritt: aktive Testausgabe Soll 500 f/netto 100 f/Rest 400 f, Lieferantenteilerstattung 40 f mit Pflichtgrund und Vorschau; erwartet Soll 460 f/netto 60 f/Rest 400 f. Noch kein Bestehen dieses nächsten Falls behaupten. Gesamtabnahme offen, Seitenwechsel nicht geprüft; keine Anwendungstests für Dokumentationspflege.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt aktive Lieferantenteilerstattung korrekt: Soll 460 f, netto ausgezahlt 60 f, Rest 400 f; Pflichtgrund, Journal und Finanzübersicht stimmen. Nächster manueller Schritt: Übererstattung über verbleibende 60 f, Solländerung unter netto 60 f und vollständige Fehlbuchungsrücknahme nach Teilrefund verhindern. Keine erfolgreiche Ausführung dieser nächsten Prüfungen behaupten. Gesamtabnahme offen, Seitenwechsel nicht geprüft; keine Anwendungstests für Dokumentationspflege.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt alle drei Schutzregeln (Übererstattung, Soll unter Nettoauszahlung, Rücknahme nach Teilrefund) korrekt; Soll 460 f/netto 60 f/Rest 400 f unverändert, Journal und Finanzübersicht korrekt. Nächster manueller Schritt: zusätzliche Auszahlung 20 f Orange Money und 30 f Wave; erwartet netto 110 f/Rest 350 f, getrennte Journaleinträge und Zahlungsartfilter. Gesamtabnahme offen; Seitenwechsel nicht geprüft. Nur Dokumentation, keine neuen Anwendungstests.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt Orange Money und Wave korrekt; netto ausgezahlt 110 f, Rest 350 f, Journal, Zahlungsartfilter und Finanzübersicht stimmen. Nächster manueller Schritt: älteres Belegdatum von serverseitigem Auszahlungstag Dakar unterscheiden; künftiges Belegdatum ablehnen. Gesamtabnahme weiterhin offen, Seitenwechsel nicht geprüft. Keine Anwendungstests für reine Dokumentationspflege.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt Datumsprüfung korrekt: künftiges Belegdatum abgelehnt, Auszahlung zählt heute, netto 10 f/Rest 90 f, Finanzübersicht korrekt. Nächster manueller Schritt: kontrollierter Offline-Fehler und bewusster identischer Wiederholungsversuch ohne neue Anfrage/Schlüssel; Transportunsicherheit nicht mit nachweislich serverseitig verarbeitetem Request verwechseln. Gesamtabnahme offen, Seitenwechsel nicht geprüft. Keine neuen Anwendungstests für Dokumentationspflege.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt Offline-Test bestanden: identische bewusste Wiederholung bucht genau einmal 5 f, netto 15 f/Rest 85 f, Journal/Finanzübersicht korrekt. Antwortverlust nach tatsächlichem Servercommit damit nicht manuell bewiesen. Designänderung auf Nutzerwunsch: Abschluss-, Replay- und Standprüfungsaktionen als kontrastreiche dunkelblaue Primärbuttons mit sichtbarem Fokus, größerer Fläche, mobil voller Breite; Hinweise erklären nächsten Klick ohne automatische Wiederholung. FR/EN/DE plus WO-Fallback gepflegt. TypeScript App, 15 bestehende ExpensePage-Tests und Produktionsbuild erfolgreich; bekannte pako-Warnung. Eingeschränkter Build scheiterte an Dateizugriff, autorisierter Build erfolgreich. Designnachabnahme jetzt offen; Gesamtabnahme 10.3 offen, Seitenwechsel nicht geprüft.

Documentation review: Designnachbesserung 10.3 auf Nutzerwunsch: Aktionsbuttons Abschluss/Replay/Standprüfung auf 56px Mindesthöhe, 1rem/700 Schrift, mehr Innenabstand und kräftigeren Schatten vergrößert. Rechts unter dem Hinweistext positioniert; Trennlinie hebt Handlungsbereich von Statusmeldung ab, mobil volle Breite. Produktionsbuild nach Größen- und Positionsanpassung erfolgreich, bekannte pako-Warnung; keine neuen Verhaltenstests bei reiner CSS-Änderung. Optische Nutzerabnahme dieser letzten Anpassung offen; keine weitere fachliche Abnahme daraus ableiten.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt letzte Größe und Platzierung der hervorgehobenen Aktionsbuttons passend, alles funktioniert korrekt. Designnachabnahme für diese Buttons bestanden. Nächster manueller Schritt: kompakte Rechnungslinks unter Finanz-Einzelbuchungen auf Lesbarkeit, volle Referenz, korrektes Rechnungsziel sowie ggf. archivierte Quelle prüfen. Gesamtabnahme 10.3 weiterhin offen, Seitenwechsel mangels Daten nicht geprüft. Reine Dokumentationspflege ohne neue Anwendungstests.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt Rechnungslinks gut lesbar, korrektes Rechnungsziel, Beträge unverändert. Tooltip und archivierte Rechnungsquelle nicht ausdrücklich bestätigt, daher keine gesonderte Freigabe behaupten. Nächster manueller Schritt: aktive Testausgabe Soll 460 f/netto 110 f/Rest 350 f vollständig mit 350 f bar bezahlen; erwartet netto 460 f/Rest 0 f/PAID, weitere Auszahlung gesperrt. Gesamtabnahme offen; Seitenwechsel nicht geprüft. Keine Anwendungstests für Dokumentationspflege.

Documentation review: Teilabnahme 10.3: Nutzer bestätigt volle Restzahlung korrekt: netto 460 f, Rest 0 f, Status Bezahlt, weitere Auszahlungen gesperrt, Journal/Finanzübersicht korrekt. Nächster abschließender fachlicher Abnahmeschritt: Tages-/Wochen-/Monatsübersicht und Ergebnisformel mit Auszahlungen/Erstattungen abgleichen; keine automatischen Buchungen durch Filterwechsel. Gesamtabnahme noch nicht abschließend genehmigt. Manuell ungeprüft bleiben Seitenwechsel mangels Daten, archivierte Rechnungsquelle und tatsächlicher Antwortverlust nach Servercommit (letzterer automatisiert abgesichert). Keine Anwendungstests bei Dokumentationspflege.

Documentation review: 10.3 vom Nutzer abschließend genehmigt, einschließlich Zeitraumfilter und Ergebnisformel. Manuelle Ausgabenanlage, Auszahlungen/Restzahlung, Fehlbuchungsrücknahme, aktive und stornierte Lieferantenrefunds, Pflichtgründe/Audit, Schutzregeln, veraltete Version, Offline-Replay, Rollen/API403, Listenfilter, Zahlungsarten, Datum, I18n/Bedienung, Rechnungslinks und finale Aktionsbuttongestaltung bestanden gemäß Nutzerbefunden. Bewusst verbleibende Prüflücken: Seitenwechsel mangels Daten; archivierte Rechnungslinks. Tatsächlicher Antwortverlust nach Servercommit nicht manuell nachgestellt; Offline-Replay beweist diesen Sonderfall nicht. Bestehende automatisierte Absicherung getrennt behandeln. Letzte Verifikation unverändert: 543 Backendtests/1412 Frontendtests im vollen Implementierungslauf; spätere Aktionsdesignänderung mit 15 ExpensePage-Tests, TypeScript und Produktionsbuild, anschließende reine CSS-Größe/Position mit erfolgreichem Build, bekannte pako-Warnung. Keine neuen Tests bei dieser Dokumentationsfreigabe. Kein Commit durch Agenten. Nächster geplanter fachlicher Schritt: 10.4 wiederkehrende Kosten als Vorschläge, ohne automatische Buchung/Auszahlung; separate Beauftragung/Detailprüfung.

Documentation review: 10.4 beauftragt: zunächst nur Anforderungen festlegen, keine Implementierung. Bestehendes MANUAL-only-Ausgabenmodell geprüft: Herkunft/Periodenbezug benötigen bei späterer Umsetzung neue Migration. Entwurf docs/finance-10.4-requirements.md angelegt (Backend); ADMIN-only, keine automatische Ausgabe/Auszahlung und Zahlungsbasiswirkung erst bei Geldbewegung bleiben verbindlich. Detailvorschläge zu Intervallen/fest-variabel/Kalender/Pause/Überspringen/Versionen/Übernahme zur Nutzerfreigabe, nicht als genehmigt behandeln. 10.3 weiter genehmigt mit dokumentierten Prüflücken, Zwischenstand laut Nutzer committet. Keine Codeänderung, Migration, Anwendungstests oder Commits ausgeführt.

Documentation review: 10.4-Anforderungen vom Nutzer als Umsetzungsgrundlage akzeptiert; Praktikabilität/Einfachheit nach Umsetzung erneut bewerten. 10.4.1 ausdrücklich beauftragt und Backend implementiert, manuelle Abnahme offen. Neue V26__recurring_cost_templates.sql (V1–V25 unverändert): eigene Vorlagen, unveränderliche zeitlich gültige Fassungen, Pausen, append-only Audit. ADMIN-only HTTP und Service /api/finance/recurring-costs: create/list/read/edit/pause/resume/events/suggestions. MONTHLY/QUARTERLY/YEARLY, FIXED/VARIABLE mit optionalem Richtwert, Startanker/Endmonat, Tag31/Monatsletzter, keine Wochenendverschiebung. Vorschlagsbereich maximal120 Kalendermonate, due/overdue standardmäßig bis heute Dakar, future/paused explizit einschaltbar; GET ohne Writes. Revisionen nur ab zukünftiger Intervallperiode nach laufendem Monat/letzter Fassung, historische Vorschläge unverändert. Pausen nach Dakar-Kalendertag [pausedOn,resumedOn): ältere offene Fälligkeiten bleiben, pausierte Fälligkeiten werden nicht nachgeholt. Gleicher Key/Body gleicher Receipt, geänderter Body409, expectedVersion, atomare Änderung/Audit/Receipt; Requeststripe vor einer Vorlage. Keine automatische Anlage/Auszahlung, keine RECURRING-Erweiterung der expenses in V26, keine Übernahme/Überspringen/Frontend in diesem Schritt (10.4.2/10.4.3 folgen). Keine Gehälter/Export/Upload. Vollsuite Maven:573 Tests bestanden,0 Fehler/0 übersprungen;30 neue Tests (11 Kalender,17 Integration inklusive Rollenparameter,2 echte Paralleltests), isolierte jobflow_test/jobflow_regression und bestehende isolierte Migrationstests. Zwei anfängliche MockMvc-Testauthentifizierungsfehler korrigiert, Produktionsguards unverändert; alter Migrationstest erwartet26, bisherige Checksumprüfung erhalten. Frontendcode unverändert, daher keine neuen Frontendtests/Build. Backend-Neustart nötig für V26 auf Nutzerlaufzeit; Agent hat normale Anwendungsdatenbank nicht migriert. API/Postman-Beispiele in docs/finance-10.4.1-api.md; Anforderungen aktualisiert. Kein Commit/Staging/Deployment.

Documentation review: Teilabnahme 10.4.1: Nutzer bestätigt monatliche Mietvorlage korrekt angelegt, vier Fälligkeiten angezeigt, Ausgabenanzahl und Finanzsummen unverändert. Nächster manueller Schritt: denselben POST mit identischem Body und ursprünglichem Idempotency-Key wiederholen; gleicher templateId/version Receipt, keine zweite Vorlage oder zusätzlicher CREATED-Auditeintrag. Kein Bestehen dieses nächsten Falls behaupten. 10.4.1 insgesamt weiterhin manuell offen; keine Anwendungstests für Dokumentationspflege.

Documentation review: Teilabnahme10.4.1: Nutzer bestätigt identischen Create-Replay mit gleicher templateId/Version, keine zweite Vorlage, totalElements1, Ausgabenanzahl und Finanzsummen unverändert. Nächster manueller Schritt: VARIABLE-Vorlage ohne Richtbetrag mit Monatsletztem und Vorschlägen Januar–März2027 (31.01/28.02/31.03). Manuelle Gesamtabnahme weiterhin offen; keine Anwendungstests für Dokumentationspflege.

Documentation review: Teilabnahme10.4.1: Nutzer bestätigt VARIABLE-Vorlage ohne Richtbetrag, Fälligkeiten31.01/28.02/31.03.2027, amount null, Ausgabenanzahl und Finanzsummen unverändert. Vorheriger401 durch neuen ADMIN-Token behoben, kein Backendfehler daraus ableiten. Nächster manueller Schritt: QUARTERLY ab Februar2027 mit EndmonatAugust2027; Vorschläge Februar/Mai/August und passende dreimonatige Perioden. Gesamtabnahme offen; keine Anwendungstests bei Dokumentationspflege.

Documentation review: Teilabnahme10.4.1: Nutzer bestätigt vierteljährliche Fälligkeiten und Perioden korrekt, genau drei Vorschläge, November ausgeschlossen, Ausgabenanzahl und Finanzsummen unverändert. Nächster manueller Schritt: ursprüngliche monatliche Mietvorlage versioniert ab Januar2027 auf110000 f ändern, Dezember2026 bleibt100000 f, Änderungsgrund und Audit prüfen. Monatsbeispiele gelten für Testvorlage ab Dezember2026; zukünftige Gültigkeit relativ zum aktuellen Dakar-Monat beachten. Gesamtabnahme offen; keine Anwendungstests für Dokumentationspflege.

Documentation review: Teilabnahme10.4.1: Nutzer bestätigt Änderung mit aktueller Version erfolgreich: Dezember100000 f, ab Januar110000 f, Version/Verlauf korrekt, Ausgabenanzahl/Finanzsummen unverändert. Zuvor gemeldeter Versionskonflikt wurde nach Lesen des aktuellen Stands gelöst; kein pauschales Bestehen zusätzlicher Konflikttests behaupten. Nächster manueller Schritt: Pause der Mietvorlage mit aktueller expectedVersion/Pflichtgrund, ältere offene Fälligkeiten sichtbar und zukünftige PAUSED nur bei includePaused=true prüfen. Gesamtfreigabe10.4.1 weiter offen; keine Anwendungstests bei Dokumentationspflege.

Documentation review: Teilabnahme10.4.1: Nutzer bestätigt Pause korrekt, ältere Fälligkeiten sichtbar, pausierte Termine mit includePaused=true als PAUSED, Ausgabenanzahl und Finanzsummen unverändert. Nächster manueller Schritt: Resume mit aktueller Version/Pflichtgrund, paused=false, geschlossener Pausenzeitraum, RESUMED-Audit. Tagbasierte Semantik beachten: Pause und Resume am selben Dakar-Tag ergeben leeres Intervall, daher kein manueller Beweis für mehrtägiges Nichtnachholen; dieser Kalenderfall automatisiert geprüft. Gesamtabnahme weiter offen; keine neuen Anwendungstests bei Dokumentationspflege.

Documentation review: Teilabnahme10.4.1: Nutzer bestätigt Resume korrekt: paused=false, Version/Verlauf stimmen, Termine wieder verfügbar, Ausgabenanzahl/Finanzsummen unverändert. Mehrtägiges Nichtnachholen nicht zusätzlich manuell bewiesen (tagbasierte Pause/Resume, automatisierter Kalenderfall bleibt getrennt). Nächster manueller Schritt: fehlenden Pflichtgrund und rückwirkende Revision ablehnen, Vorlage/Version/Verlauf/Geldsummen unverändert. Gesamtabnahme weiterhin offen; keine Anwendungstests bei Dokumentationspflege.

Documentation review: Teilabnahme10.4.1: Nutzer bestätigt fehlender Pflichtgrund und rückwirkende Revision jeweils HTTP400, Version/Fassungen/Audit unverändert, ebenso Ausgabenanzahl und Finanzsummen. Nächster manueller Schritt: neue recurring-costs API für MANAGER/ACCOUNTING/EMPLOYEE/CUSTOMER lesen und schreiben jeweils403, danach ADMIN-Zugriff200. Gesamtabnahme weiter offen; keine neuen Anwendungstests bei Dokumentationspflege.

Documentation review: Teilabnahme10.4.1: Nutzer bestätigt Nicht-ADMIN-Rollen HTTP403, ADMIN200, Vorlage aktiv, Version und Finanzsummen unverändert. Nächster manueller Schritt: YEARLY-Vorlage ab Februar2024 mit dueDay29, endMonthFebruar2028; fünf Vorschläge2024–2028 mit29/28/28/28/29Februar, ohne Ausgaben-/Geldanlage. Gesamtabnahme weiter offen; keine Anwendungstests bei Dokumentationspflege.

Documentation review: Teilabnahme10.4.1: Nutzer meldet zum Jahres-/Schaltjahrtest alles läuft perfekt; als Bestehen dieses zuletzt beschriebenen Falls erfasst. Keine pauschale Endfreigabe10.4.1 ableiten. Nächster abschließender manueller Schritt: Vorlagenlistensuche und Pagination mit size2 anhand vorhandener Testvorlagen. Frühere Prüflücke Ausgabenlistenpagination10.3 bleibt getrennt; Vorlagenpagination bestätigt diese nicht automatisch. Gesamtabnahme10.4.1 noch offen; keine Anwendungstests bei Dokumentationspflege.

Documentation review: 10.4.1 vom Nutzer abschließend genehmigt: zuletzt Listensuche/Seitenwechsel korrekt und Ausgabenanzahl/Finanzsummen unverändert. Vorherige Einzelbefunde für monatliche/variable/vierteljährliche/jährliche Vorlagen, Monatsende/Schaltjahr, historische Fassungen, Idempotenz, Pause/Resume, Pflichtgrund/Retroaktivschutz und Rollen bleiben erhalten. Klarstellung am tatsächlichen Code geprüft: Intervall MONTHLY/QUARTERLY/YEARLY (1/3/12 Monate) ist unabhängig von expense categoryId (z.B.Miete/Strom/Wasser). Keine Einschränkung von Kategorien auf drei Werte und keine automatische Geldbewegung. Gesamter10.4-Frontend-/Übernahmeumfang damit nicht fertig. Nächster Schritt10.4.2: sichere Übernahme/Überspringen von Perioden und bestehende Ausgabenintegration, separat beauftragen. Verbleibende manuelle Einschränkung: mehrtägige Pause ohne Nachholen nicht real nachgestellt, gleicher-Tag-Resume bestätigt; automatisierter Kalenderfall bestanden.30 neue/573 gesamte Backendtests im Implementierungslauf bestanden; keine neuen Tests für reine Abnahmedokumentation. Ältere10.3-Prüflücken (Ausgabenlistenpagination, archivierte Rechnungslinks) nicht automatisch durch Vorlagenlistentest geschlossen. Kein Staging/Commit durch Agenten; Git-Befehle bereitgestellt.

Documentation review: 10.4.1-Zwischenstand laut Nutzer committet; 10.4.2 ausdrücklich beauftragt und Backend implementiert, manuelle Abnahme offen. Neue V27__recurring_cost_occurrences.sql, V1–V26 unverändert. ADMIN-only OccurrenceController/Service unter /api/finance/recurring-costs/{id}/periods: list/preview/events, adopt/skip/restore. Nur fällige unpausierte Periode übernehmbar/überspringbar. Vorlagenversion+Periodenversion+Fassungs-ID müssen passen. VARIABLE tatsächlicher Betrag>0, FIXED-Abweichung und Fälligkeitsabweichung mit Pflichtgrund; Belegdatum nicht künftig. Übernahme erzeugt genau eine unbezahlte RECURRING-Ausgabe samt bestehendem Ausgaben-Audit, unveränderlicher Herkunft (Vorlage/Fassung/Periode/Snapshot), keine Auszahlung/Ergebniswirkung. SKIPPED/RESTORED mit Pflichtgrund ohne Ausgabe/Geldfluss; getrenntes unveränderliches Periodenjournal. DB-Eindeutigkeit in Ausgaben und Entscheidungen pro Vorlage/Periode, passende Fremdschlüssel, Quelle/Snapshot geschützt; ADOPTED auch nach Storno dauerhaft verbraucht. Vorschlags-GET blendet ADOPTED/SKIPPED aus; periods-Liste kann entschiedene Perioden explizit zeigen. Jede Entscheidung erhöht auch Vorlagenversion, andere geladene Vorschauen neu prüfen. Idempotenz-Namespace recurring-period, gleicher unveränderlicher Befehl liefert gefrorenen Receipt; keine automatischen Retries. Requeststripe→eine Vorlage→neue Ausgabe/Entscheidung/Audit/Receipt atomar, bestehender Zahlungspfad sperrt keine Vorlage. Kein Frontend für Vorlagen in10.4.2; API um expense.source ergänzt, bestehender Ausgabenbereich kompatibel. Vollsuite Maven596 Tests bestanden,0 Fehler/0 übersprungen;23 neue Tests (19 Integration inkl.Rollenparameter,3 echte Parallelfälle+1 Audit-Rollback mit identischer anschließender Wiederholung). Erstlauf-Rollbacktest erwartete ungewickelte Ausnahme, nun korrekte Spring-Ausnahme samt Ursache geprüft; Produktionsguards unverändert. Bestehende isolierte Konkurrenztest-Cleanup auf explizite zusammenhängende Finanztabellen erweitert, DB/Schema-Guard unverändert, kein CASCADE. Migrationstest erwartet27, alte Checksummen erhalten. Nur isolierte Testdatenbanken, normale DB nicht durch Agenten migriert. Frontendcode unverändert, keine neuen Frontendtests/Build. Backend-Neustart für V27 erforderlich; API/JSON-Abnahme in docs/finance-10.4.2-api.md. Beide context/AGENTS und betroffene Pläne/API/README/HELP gepflegt. Kein Staging/Commit/Deployment; nächster Entwicklungsschritt nach Abnahme10.4.3 Frontend.

Documentation review: 10.4.3 vom Nutzer ausdrücklich beauftragt: Frontend für wiederkehrende Kosten und Periodenentscheidungen implementiert, manuelle Abnahme/Design/Praktikabilität offen. Nutzer meldete zuvor Backend10.4.2 läuft perfekt und autorisierte diesen Folgeschritt; nicht sämtliche ungenannten manuellen Backendfälle als einzeln nachgewiesen behandeln. Neue ADMIN-Routen /finance/recurring-costs, /create, /:id, /:id/periods/:period; Einstieg Finanzen und Ausgaben. Lazy typed RecurringApi validiert Vorlagen/Fassungen/Pausen/Vorschau/Receipt/Audit/Seiten. Liste automatische Suche300ms/Status/Pagination; Detail mit heute gültigen Bedingungen, Fassungen, explizitem Zeitraum (Defaultletzte12Monate/abBeginn), Zukunft/Pause/Entschieden-Filter und Verlauf; Anlage/versionierte Zukunftsänderung/Pause/Resume mit App-Dialogen. Perioden-Prüfansicht adopt/skip/restore, Pflichtgrund bei Skip/Restore/Änderung oder Festbetrag/Fälligkeitabweichung; tatsächlicher variabler Betrag bleibt zunächst leer, Richtwert nie still übernehmen. Belegdatum nicht künftig, alle3 erwarteten Versions-/Fassungswerte aus Vorschau. Übernahme nur unbezahlte Ausgabe, Link zur bestehenden Ausgabenseite, keine Auszahlung/Profitwirkung durch Vorlagen/Übernahme. Bestätigte Erfolgsergebnisse erst nach exaktem Receipt und unveränderlichem Auditnachweis; Adoption zusätzlich passendes Ausgaben-Erstellungsereignis/Quelle/Betrag/Datum/Referenz. Geänderte Identität/Fassung oder fehlendes Audit bleibt ungeklärt. RecurringSubmissionService hält eingefrorenen Body/UUID/Ziel/Prüfvorschau über Routenwechsel, keine automatischen POST-Retries; Transportfehler nur bewusster identischer Replay, bekannter Receipt mit GET-Fehler nur GET erneut. Rejected bekannterDatensatz erst nach frischem Lesen abschließbar; bei anderweitig ADOPTED nach Konflikt keine neue Übernahme angeboten. Session-/Rollenwechsel verbergen/canceln laufende Daten, Reloadwarnung bei Unklarheit; kein Recovery über erzwungenen Reload/Logout behauptet. Gemeinsamer FinanceCommandLock sperrt neue Writes in Ausgaben und wiederkehrenden Kosten bei ungeklärtem Gegenbereich mit Rücklink; bestehende unabhängige Rechnungskassierrechte unberührt. Große kontrastreiche Abschluss-/Prüfbuttons rechts, mobilbreit. FR/EN/DE lazy recurring.*-Katalog, WO-FR-Ersatz, neue CREATED_FROM_RECURRING-Beschriftung im Ausgabenverlauf. Sprachwechsel bewahrt Drafts/Zeitraum/Periode/ungeklärten Befehl. 1464 Frontendtests/59Dateien bestanden (52 neu), App-/Spec-TypeScript und Produktionsbuild erfolgreich, Initial495.38kB ohne neue Budgetwarnung/keine Budgeterhöhung; nur bekannte pako-Warnung. Frühe Template-Klammer-, dynamischeRequired-, TestWhitespace- und TestRequest-Zugriffsfehler korrigiert, Guards nicht gelockert. Backendcode/Schema in diesem Schritt unverändert, daher keine erneuten Backendtests; letzter Backendstand596 bestandene Tests aus10.4.2 separat erhalten. Keine Live-Browser-/Nutzerdesignabnahme durch Agenten behauptet; Anleitung Frontend docs/finance-10.4.3-acceptance.md. Beide context/AGENTS/README/HELP/Finanz-/I18n-/API-Dokumente gepflegt. Vorhandene uncommittete10.4.2-Änderungen erhalten; kein Staging/Commit/Deployment/echte Buchung.

Documentation review: Manuelle UI-Diagnose10.4.3: Nutzer fand keine übersprungene Zeile/Wiederfreigabe. Aktuelles JobFlow-Fenster read-only per Screenshot geprüft: Vorlage6 VARIABLE-Testvorlage, ZeitraumDezember2026, Filter entschiedene Perioden aktiv, vorhandene Dezemberzeile zeigt Als Ausgabe übernommen (ADOPTED), nicht SKIPPED. Daher Wiederfreigabe für diese Periode fachlich ausgeschlossen; für Skip/Restore-Test andere offene fällige Periode verwenden. Keine Browser-/UI-Daten geändert, keine Buchung/kein Storno/keine neue Vorlage durch Agenten. Kein allgemeines Bestehen des Skip/Restore-UI-Tests ableiten, keine Codeänderung/keine Anwendungstests nötig.

Documentation review: Abnahmestatus10.4.3 vom Nutzer ausdrücklich festgelegt: Sonderfall bestätigter Receipt mit fehlgeschlagener GET-Verifikation = NICHT MANUELL GEPRÜFT, AUTOMATISIERT BESTANDEN (bestehender Test prüft GET-only ohne POST-Replay). Kein neuer Testlauf/keine pauschale Gesamtfreigabe. Nächster manueller Schritt: gemeinsame Finanzsperre in derselben App-Instanz prüfen, zunächst unklare Periodenübernahme→Ausgaben gesperrt. Verbindung nach Offlinefehler wieder online stellen, aber noch nicht wiederholen/neuladen; in demselben Tab navigieren, Rücklink nutzen und erst danach identischen Vorgang klären. Getrennte Tabs sind eigenständige Speicherinstanzen und beweisen diese Frontendsperre nicht; Backend schützt unabhängig per Version/Eindeutigkeit. Gegenrichtung Ausgaben→wiederkehrende Kosten bleibt anschließend zu prüfen. Nur Dokumentation, keine Codeänderung/Anwendungstests/Commit.

Documentation review: Teilabnahme10.4.3: Nutzer bestätigt gemeinsame Finanzsperre Richtung wiederkehrende Kosten→Ausgaben bestanden: während ungeklärter Übernahme keine Ausgabe speicherbar, nach bewusster Prüfung und Abschließen wieder möglich. Gegenrichtung Ausgaben→wiederkehrende Kosten jetzt zur manuellen Prüfung, noch nicht bestanden. Im selben Tab/ohne Reload nach Offlinefehler wieder online, unklaren Ausgabenbefehl noch nicht wiederholen, Vorlagenanlage muss gesperrt bleiben; Rücklink klärt Originalvorgang, danach Freigabe. GET-Verifikation nach Receipt weiterhin nicht manuell geprüft/automatisiert bestanden. Nur Dokumentationspflege, keine neuen Anwendungstests/Codeänderungen/Commit.

Documentation review: Teilabnahme10.4.3: Nutzer bestätigt Finanzsperre Gegenrichtung Ausgaben→wiederkehrende Kosten bestanden. Testausgabe genau einmal100 f, netto0/Rest100 f, Finanzsummen unverändert. Beide Richtungen der gemeinsamen Sperre manuell bestanden. Nächster manueller Schritt: ungeklärte Anfrage bleibt bei Navigation innerhalb desselben Tabs erhalten; Reloadwarnung prüfen und Neuladen abbrechen, anschließend bewusst identischen Originalbefehl klären. Kein erzwungener Reload/Logout und keine Recovery über diesen Abbruch behaupten. Bekannte Einschränkung: In-Memory-Speicher nur aktuelle App-Sitzung; unbekannten Ausgang nach erzwungenem Abbruch nicht durch neue Anlage umgehen. GET-Verifikationssonderfall weiterhin nicht manuell geprüft/automatisiert bestanden. Keine Codeänderung/Anwendungstests/Commit.

Documentation review: Teilabnahme10.4.3: Nutzer bestätigt Routenwechsel und Reloadwarnung bestanden, Neuladen abgebrochen, anschließender bewusster Replay legt genau einmal50 f Ausgabe an, netto0/Rest50 f und Finanzsummen unverändert. Nicht als Recovery nach tatsächlichem Reload/Logout interpretieren. Audit-Sonderfall technisch ergänzt: zwei neue simulierte HTTP-Tests finden passenden Periodennachweis auf späterer Seite bzw.stoppen nach exakt101 Seiten (0–100) ohne Match; letzterer hält ungeklärten Zustand/Finanzsperre und sendet keinen neuen POST/keine Seite101. Gezielter RecurringSubmissionService-Lauf18 Tests bestanden,0 Fehler. Letzter vollständiger Frontendlauf weiterhin1464 vor diesen zwei neuen Tests; keine neue volle1466-Suite behaupten. Anwendungs-/Backendcode unverändert, keine realen Testdaten/Geldbewegungen. Fehlender/falscher Nachweis automatisiert abgesichert; 101-Grenze für Periodenquelle gezielt geprüft, Expense-Erstellungsquelle verwendet laut Code dieselbe Grenze, aber kein separater101-Seiten-Test für diese Quelle. Manuell hierfür keine großen Datenmengen angelegt; technischer Punkt nicht manuell geprüft, automatisierte Nachweise wie beschrieben. Nächster praktischer manueller Schritt: Sprachwechsel und Entwurfserhalt in der neuen Oberfläche ohne Speichern; Gesamtfreigabe10.4.3 weiter offen. GET-Verifikationssonderfall weiterhin Nutzerstatus nicht manuell geprüft/automatisiert bestanden. Kein Commit/Staging.

Documentation review: 10.4.3 Nachbesserung auf Nutzerbefund: Beginn-Monatsinhalt blieb trotz App-Sprachwechsel deutsch (z.B.Dezember2026). Ursache: native input[type=month]-Anzeige richtet sich nach Browser-/Systemsprache. Beginn/Gültig-ab/optionalen Endmonat im Vorlagenformular durch gemeinsame LocalizedMonthInput-CVA-Komponente ersetzt: appsprachige Intl-Monatsnamen (UTC), separates numerisches Jahr, optionale Löschaktion, zugängliche Gruppen-/Feldnamen, Touch/Disabled/Required-/Teilwertvalidierung. Modellschnittstelle bleibt YYYY-MM; Sprachwechsel emittiert keine neue Wertänderung/Schreibanfrage und erhält komplette wie teilweise Eingaben. Unvollständiger optionaler Endmonat wird als ungültig blockiert, nicht still als leer gespeichert. DEDezember/ENDecember/FRdécembre/WOfranzösischer Ersatz geprüft. Neue recurring.monthLabel/yearLabel/clearMonth-Texte, Layout an bestehende Formularfelder angeglichen. Anfangsprobleme initialer select-Auswahl/optionalem Validatorwechsel korrigiert und gezielt geprüft.7 neue Monatsfeldtests (5 gemeinsameKomponente,2 Formularintegration); vollständiger Frontendlauf1473 Tests/60Dateien bestanden,0 Fehler. Damit jetzt auch frühere zwei Auditgrenztests im vollen Lauf enthalten. App-/Spec-TypeScript und finaler Produktionsbuild erfolgreich; identische CSS-Regeln zusammengefasst, keine Budgeterhöhung/neue Budgetwarnung, nur bekannte pako-Warnung. Backendcode/API/Schema unverändert, keine neuen Backendtests/echten Buchungen. Beide context/AGENTS und betroffene README/I18n/Finanz-/Abnahmehinweise gepflegt. Manuelle Nachprüfung Monatsfelder/Sprachwechsel durch Nutzer noch offen; nicht vollständige10.4.3-Abnahme behaupten. Kein Staging/Commit/Deployment.
Durable locale rule: Recurring month fields use LocalizedMonthInput with app-locale month names and canonical YYYY-MM values. Do not revert to native input[type=month] or emit model changes on language switching. Partial optional months must remain invalid rather than silently disappearing.

Documentation review: Teilabnahme10.4.3: Nutzer bestätigt Monatsnamen-Sprachwechsel und Erhalt von Monat/Jahr/übrigen Eingaben, nichts gespeichert. Sprachliche Monatsfeld-Nachprüfung bestanden, keine pauschale Gesamtfreigabe. Zusätzlicher Designauftrag im Kontext der Monatsauswahl umgesetzt: ein zusammengehöriges abgerundetes Feld, dezentes Kalendersymbol, klar abgesetztes zentriertes Jahr, diskrete optionale Löschaktion, ruhige Hover-/Fokusdarstellung im bestehenden Dunkelblau. Symbol bei sehr schmalem Viewport ausgeblendet, damit Monatsnamen lesbar bleiben. ISO-Modell/Validierung/Locale-/Speicherlogik unverändert.32 betroffene Monats-/Formulartests bestanden, Produktionsbuild erfolgreich, nur bekannte pako-Warnung/keine neue Budgetwarnung. Letzter voller Testlauf1473 bleibt separat; für diese Gestaltungsänderung kein neuer voller Lauf. Beide context/AGENTS und relevante Frontend-Abnahme-/I18n-/README-Hinweise gepflegt. Neue optische Nachabnahme sowie schmale Ansicht/Tastatur/Escape als nächster manueller Schritt offen. Keine echten Datenänderungen/Codeänderung im Backend/Commit/Deployment.

Documentation review: Teilabnahme10.4.3: Nutzer bestätigt finale Monatsfeldgestaltung, schmale Ansicht, Tastaturbedienung und Escape korrekt; Eingaben bleiben erhalten, nichts gespeichert. Dieser Design-/Bedienfall bestanden, Gesamtfreigabe noch offen. Nächster manueller Schritt: Frontend-Sichtbarkeit/Berechtigungen der wiederkehrenden Kosten für MANAGER,ACCOUNTING,EMPLOYEE,CUSTOMER gegenüber ADMIN. Keine Finanznavigation oder neue Vorlagen-/Periodenaktionen für Nicht-ADMIN; ADMIN weiterhin zugänglich. Login-Rückleitung nach direktem URL-Neuladen ist kein eigenständiger Rollenbeweis. Backend-API403 und automatisierte neue Routenguards getrennt erhalten. Keine Codeänderung/neue Anwendungstests/Commit.

Documentation review: Teilabnahme10.4.3 anhand vom Nutzer gelieferter Screenshots: als ADMIN bezeichnetes Bild zeigt Finances und Kontenverwaltung. Andere Bilder zeigen Rollen MANAGER,EMPLOYEE,CUSTOMER mit jeweils passender Navigation ohne Finanzbereich/wiederkehrende Kosten. UI-Sichtbarkeit dieser drei Nicht-ADMIN-Rollen durch Bildbefund belegt; keine Aussage über auf Screenshots nicht gezeigte API-/Schreibaufrufe ableiten. ACCOUNTING ist auf den Bildern nicht erkennbar und bleibt für diese manuelle Frontend-Sichtbarkeitsprüfung offen. Frühere Backend403-/automatisierte Routenguardprüfungen bleiben getrennt erhalten. Keine Namen/Telefon-/Rechnungsdaten aus Bildern dokumentieren. Keine Codeänderungen/Anwendungstests/Commit; Gesamtfreigabe10.4.3 noch offen.

Documentation review: Teilabnahme10.4.3: Nutzer bestätigt ADMIN kann Vorlagen und Fälligkeiten weiterhin öffnen und erklärt Rollenprüfung bestanden. ACCOUNTING-Konto ist nicht vorhanden; diesen manuellen Teil daher ausdrücklich NICHT GEPRÜFT, automatisierte Rollen-/Routenguardtests bestanden. MANAGER/EMPLOYEE/CUSTOMER-Sichtbarkeit zuvor per Screenshots belegt. Keine manuelle ACCOUNTING-Anmeldung/403 aus diesem Befund behaupten und kein Konto nur für Test anlegen. Nächster abschließender praktischer Schritt: bekannte übernommene Testperiode nach bewusstem Abschluss erneut öffnen/aktualisieren, vorhandene Ausgabe verknüpft, keine zweite Übernahme, Betrag/Journal/Finanzsummen unverändert; Verlauf prüfen. Gesamtfreigabe10.4.3 noch nicht ausdrücklich erteilt; reine Dokumentation ohne neue Anwendungstests/Code/Commit.

Documentation review: 10.4.3 vom Nutzer abschließend genehmigt. Letzter manueller Fall bestätigt: Status, Verknüpfung zur vorhandenen Ausgabe und Periodenverlauf bleiben nach erneutem Öffnen/Aktualisieren erhalten; Finanzsummen unverändert, keine doppelte Anlage. Finale Gestaltung/Sprachwechsel/Monatswerte/Entwurfserhalt/schmale Ansicht/Tastatur/Escape und gemeinsame Finanzsperre beider Richtungen zuvor vom Nutzer bestätigt; Routenwechsel und abgebrochener Reload mit genau einmal50-f-Ausgabe ebenfalls bestätigt. Genehmigung bleibt mit ausdrücklichen Prüflücken: ACCOUNTING mangels Konto nicht manuell geprüft (automatisierte Rollen-/Routentests bestanden); bestätigter Receipt mit anschließendem GET-Ausfall nicht manuell geprüft/automatisiert bestanden; Auditgrenzfall nicht manuell massenhaft nachgestellt, Perioden-Audit101-Seiten-Grenze und spätere-Seite-Nachweis gezielt automatisiert bestanden, Expense-Quelle gleiche Codegrenze ohne separaten Grenztest. Offline-Test ist kein Beweis tatsächlichen Antwortverlusts nach Servercommit; keine Recovery nach erzwungenem Reload/Logout zugesichert. Nicht einzeln bestätigte frühere Gesprächsbeispiele nicht als gesonderte Livebeobachtung darstellen. Letzter vollständiger Frontendlauf1473/60Dateien, App-/Spec-TypeScript und Build bestanden; anschließende reine Monatsfeldgestaltung mit32 gezielten Tests/Build erfolgreich, pako-Warnung bekannt, keine Budgeterhöhung. Backend596 Tests aus10.4.2 historisch getrennt, keine erneuten Anwendungstests für Abnahmedokumentation. Beide context/AGENTS/README/HELP/Finanz-/I18n-/Abnahmeunterlagen gepflegt. Gitstatus geprüft: Backend10.4.2-Code/V27 und zugehörige Doku noch uncommittet, Frontend10.4.3 ebenfalls; Gitbefehle für zwei zusammenpassende Commits bereitstellen, kein Commit/Staging durch Agenten. Nächster geplanter Schritt10.4.4 Integration/Abschluss wiederkehrender Kosten separat, Gehälter10.5 noch nicht implementiert. Ältere10.3-Prüflücken und Wolof/physischerDruck bleiben unverändert.

Documentation review: 10.4.4 ist beauftragt. Voriger Zwischenstand laut Nutzer committet; beide Repositories waren zu Beginn sauber. Drei zusätzliche PostgreSQL-Integrationstests verbinden Skip/Restore/Übernahme mit Auszahlung, aktiver und stornierter Lieferantenerstattung, eingefrorenem Replay und dauerhaft verbrauchter Periode; getrennte Perioden/historische Quellen/zukünftige Fassungen sowie Dakar-Tag/Woche/Monat/Zahlungsart werden gemeinsam geprüft. Gezielter Backendlauf:22 Tests bestanden. Keine neue Migration und keine Änderung fachlichen Produktionscodes. Abschließende manuelle Integration/Praktikabilität und Nutzerfreigabe10.4.4 bleiben offen; Anleitung frontend docs/finance-10.4.4-acceptance.md. 10.4.3 bleibt genehmigt, bestehende Prüflücken ausdrücklich erhalten: ACCOUNTING ohne Konto, GET-Ausfall nach Receipt und Auditgrenzfall nicht manuell geprüft; Offlinefall kein Nachweis echten Antwortverlusts nach Commit, keine Recovery nach erzwungenem Reload/Logout; mehrtägige Pause nicht real abgewartet. Ausgabenquellen-Auditgrenze ohne separaten Grenztest. Frühere10.3-Lücken/Wolof/physischer Druck unverändert. Gehälter10.5 noch separat. Keine echten Geschäftsbuchungen, kein Staging/Commit/Deployment.

Verifikation10.4.4: vollständige Backend-Suite599 Tests bestanden,0 Fehler/0 übersprungen; vollständige Frontend-Suite1473 Tests in60 Dateien bestanden. App-/Spec-TypeScript und Produktionsbuild erfolgreich; nur bekannte pako-CommonJS-Warnung, keine Budgeterhöhung. Drei neue Backend-Integrationstests; fachlicher Produktionscode/Schema unverändert. Abschlussabnahme10.4.4 bleibt offen.

Teilabnahme10.4.4: Nutzer bestätigt einmalige Übernahme bestanden: genau eine Ausgabe mit Soll1.000 f/netto ausgezahlt0 f/Rest1.000 f, Gewinn unverändert. Nächster manueller Schritt: auf derselben Ausgabe200 f CASH auszahlen; erwartet netto200 f/Rest800 f und heutiger Gewinn um200 f niedriger. Auszahlung noch nicht bestätigt; Gesamtfreigabe10.4.4 offen. Dokumentationspflege ohne neue Anwendungstests; letzte Regression599 Backend-/1473 Frontendtests sowie TypeScript/Build bestanden bleibt unverändert.

Teilabnahme10.4.4: Nutzer bestätigt Barauszahlung200 f bestanden: netto ausgezahlt200 f/Rest800 f, genau ein CASH-Journaleintrag, Gewinn um200 f gesunken. Nächster manueller Schritt: dieselbe Ausgabe mit Pflichtgrund stornieren; erwartet CANCELLED/netto200 f/Rest0 f, keine automatische Erstattung, Gewinn gegenüber Stand nach Auszahlung unverändert. Storno noch nicht bestätigt; Gesamtfreigabe10.4.4 offen. Nur Dokumentation, keine neuen Anwendungstests; letzte Regression599 Backend-/1473 Frontendtests plus TypeScript/Build bleibt gültiger letzter Nachweis.

Teilabnahme10.4.4: Nutzer bestätigt Lieferantenerstattung200 f korrekt: Ausgabe bleibt storniert, netto ausgezahlt0 f/Rest0 f, Auszahlung und Erstattung getrennt im Journal, Gewinn wieder auf Ausgangswert. Nächster letzter Integrationsschritt: ursprüngliche Kostenperiode mit entschiedenen Perioden erneut öffnen/aktualisieren; erwartet weiterhin ADOPTED, identischer Link zur stornierten Ausgabe, keine erneute Übernahme, Verlauf und Summen unverändert. Dieser Persistenzfall und Gesamtfreigabe10.4.4 noch offen. Keine neuen Anwendungstests bei Dokumentationspflege; letzte Verifikation599 Backend-/1473 Frontendtests sowie TypeScript/Build bestanden. Bestehende Prüflücken unverändert.

Documentation review: 10.4 einschließlich10.4.4 vom Nutzer abschließend genehmigt. Letzter Integrationsfall bestanden: Periode bleibt übernommen und mit derselben Ausgabe verknüpft, zweite Übernahme gesperrt, Summen unverändert. Zuvor einmalige1.000-f-Ausgabe ohne Geldwirkung,200-f-Barauszahlung und200-f-Lieferantenerstattung bei weiterhin stornierter Ausgabe bestätigt; netto/Rest0 f und Gewinn wieder Ausgangswert, beide Journaleinträge erhalten. Letzte ausgeführte Regression599 Backendtests/1473 Frontendtests, App-/Spec-TypeScript und Produktionsbuild bestanden; bekannte pako-Warnung. Keine neuen Tests für diese Dokumentationsfreigabe. Dokumentierte Prüflücken bleiben bestehen (ACCOUNTING ohne manuelles Konto, GET-Ausfall nach Receipt/Auditgrenze nur automatisiert im beschriebenen Umfang, kein Beweis tatsächlichen Antwortverlusts nach Commit, keine Recovery nach erzwungenem Reload/Logout, mehrtägige Pause nicht real abgewartet; frühere10.3-Lücken/Wolof/physischer Druck). Nächster vorgeschlagener Schritt10.5 Gehälter: zunächst Anforderungen, keine Implementierung automatisch beauftragt. Kein Staging/Commit durch Agenten.
