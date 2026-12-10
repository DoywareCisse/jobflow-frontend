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

## Angular architecture

- Retain standalone components, reactive forms, OnPush for new feature components, Signals/computed for UI state, RxJS for HTTP, and the existing service/model/fixture structure. Do not introduce frameworks, dependencies, global caches, or broad refactors without a concrete need.
- Reuse `auth.service.ts`, `roleGuard`, `ACCESS_POLICY`, `hasAllowedRole`, the existing interceptor, and shared employee form validation. Backend authorization remains authoritative.
- JWT and current user are currently held in memory. Reload/new-tab login behavior is intentional; do not introduce persistence or refresh as an incidental fix.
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

- Establish the baseline before behavioral changes. Run focused tests, full regression, both TypeScript checks, and the production build for completed application changes. Use actual results, not expected counts.
- Commands from this directory: `npm test -- --watch=false`, `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.app.json`, `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.spec.json`, `npm run build`.
- Test DOM interactions and request contracts, including roles, confirmation/cancel, duplicate actions, failures, stale responses, route/session changes, and cleanup. Keep HTTP cleanup exception-safe.
- If performing a mutation experiment, change one behavior at a time, verify a relevant assertion fails, restore the original code, and finish with regression. A failed mutation run is not the final test result.
- Provide a small manual acceptance checklist using synthetic data. Do not claim browser acceptance, a commit, a deployment, or migration on the normal database unless observed or explicitly reported by the user.

## Documentation review

Latest review: 2026-12-10, 07.7.2 employee search implemented across frontend and backend; accepted by the user on 2026-12-10 ("Genehmigt"). Reviewed both context/AGENTS pairs and README/HELP. Optional q preserves the paginated role-specific DTO contracts; new search uses basic fields only and literal LIKE input. Existing unpaginated search remains unchanged. No migration, additional agent-observed browser check or agent commit claimed. All six documentation files reconciled for user acceptance; this documentation-only update required no new test run. Executed checks and current regression status are maintained in both context files.
