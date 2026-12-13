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

- Additional photo-based motifs (2026-12-13) are prepared PNG assets only in frontend public/images/jobs/new-motifs, not registered keys. Keep the 34 existing mappings unchanged until integration. Do not infer prices, kg-package rules, or unclear garment identities from the supplied photo. Preserve historical V20; future key registration needs a new constraint migration.

- 09.3.3 saving was explicitly authorized, implemented and manually accepted by the user on 2026-12-13. This supersedes older statements that authorization is still required or current intake must remain read-only. Preserve the accepted 09.3.1/09.3.2 behavior before the explicit final confirmation.
- Intake saving sends one atomic assignment POST, never separate customer/account/invoice writes. Freeze the serialized body and cryptographic UUID per command. No automatic retries; retain the same body/key for deliberate replay. Prior uncertain persistence stays uncertain until a valid matching receipt is obtained; never unlock a new command from an unresolved attempt.
- Keep at most one session-owned in-memory submission across Angular route changes, including its pending HTTP request. Do not persist it across reload/logout or leak personal data/keys into URLs/storage/logs. Route cancellation does not establish rollback. Auth loss hides old state immediately and clears/cancels it without trapping logout.
- Success uses validated authoritative server IDs, receipt amounts and due date. Accept consistent server repricing, flag preview differences, and handle zero invoices as paid when the server does. Stored idempotency receipts describe the original command, not subsequent invoice edits. Full invoice detail/PDF requires its later scope.

- Chapter 08 is accepted and closed within its agreed internal employee-account scope. Preserve its account/employee ID distinctions, restricted creation roles, password/session rules and last-enabled-ADMIN protection. Role changes, password reset and account archiving require separately agreed scope.
- The current user requirement is intake-first: a new customer must be created atomically with their first assignment/invoice and automatic customer account; no customer self-registration or standalone customer-create UI. 09.1 now implements this through POST /api/assignments with exactly one of customerId or newCustomer. 09.1 was manually accepted by the user on 2026-12-11; distinguish user-reported acceptance from agent-observed checks.
- Proposed sequence is 09.1 atomic backend intake contract, 09.2 read catalogue, 09.3 intake form with existing/new customer, 09.4 invoice result, 09.5 assignment/status/payment, 09.6 customer login/owned views, 09.7 integration. 09.1 is accepted. 09.2 is fully implemented through the user-approved Leistungen menu and protected lazy /jobs route, and was manually accepted by the user on 2026-12-11. The user approved the intake menu and form sequence for 09.3.1. 09.3.1 including ADMIN illustration assignment was manually accepted by the user on 2026-12-12; later intake slices still require their own instruction. Defer 07.8.2 and broader customer administration; minimal customer lookup belongs to intake.
- The user approved 09.3 intake navigation, one-page form plus later review, ADMIN/MANAGER-only intake and fixed illustrations. 09.3.1 implements the user-approved Auftragsannahme menu and /assignments/create draft only; do not add order writes implicitly; the user separately authorized local payment choice and review in 09.3.2. 09.3.2 was explicitly authorized and implements validation/preview/priority/payment/review without saving; 09.3.3 still requires the next user instruction.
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

Latest review: 2026-12-13, user explicitly confirmed successful manual acceptance of 09.3.3 saving. Documentation-only acceptance update in both contexts/AGENTS and README/HELP; no new tests, agent live check, database mutation, staging or commit. Prepared additional illustrations remain separate from this acceptance and are not registered in the app. Provide scoped frontend implementation and backend documentation Git commands for user execution; keep image assets/docs unstaged.

Housekeeping (2026-12-12): removed only the user-identified accidental untracked file with a trailing dot from the frontend root; verified absence. No application changes, tests, staging or commit.
