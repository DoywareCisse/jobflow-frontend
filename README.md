# JobflowFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Project documentation

Read [context.md](context.md) for the current implementation, actual verification results, acceptance status, limitations, and next step. [AGENTS.md](AGENTS.md) defines collaboration and engineering rules. Backend instructions and context are in `../../jobflow-management-api/jobflow/`.

After changes and acceptance, maintain both projects' context and agent files and reconcile affected Markdown documentation. Keep changing test counts in the context files.

## Development server

To start a local development server, run:

```bash
ng serve --proxy-config proxy.conf.json
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

Start the backend on port 8080 before exercising API flows. Authentication is held in memory; browser reloads and new tabs require login again. Use the application's RouterLink navigation to retain the current session.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
npm test -- --watch=false
```

## Integration and security verification

`src/app/employee-workflow.integration.spec.ts` tests the real Angular application services and routes with simulated HTTP transport. Backend signed-JWT/PostgreSQL tests verify the server boundary. Neither suite alone is a live browser-to-backend test. The separately performed browser workflow and its scope are recorded in `context.md`.

Milestone 07.6.5 was accepted by the user on 2026-12-10. 07.7.1 server-side pagination is implemented and automatically verified; the user confirmed manual acceptance on 2026-12-10. Search remains a separate next step. Current test evidence and commit status remain in `context.md`.

The normal employee list excludes soft-archived rows. A database row count can therefore exceed the visible employee count; an INACTIVE employment status alone does not hide an unarchived employee.

Complete frontend verification also includes:

```powershell
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.app.json
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.spec.json
npm run build
```

There is currently no configured `ng e2e` target. Use synthetic data for browser checks; keep confirmation, self-archive protection, session boundaries, and last-ADMIN handling intact. Do not automatically retry writes or infer backend rollback from client cancellation.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Employee list pagination

Select 5, 10, 20 (default), 50 or 100 employees per page. Changing size returns to the first page; Previous/Next use server metadata. Refresh and retry retain the selected page and size. Superseded reads are cancelled. If archiving removes the selected final page, the list reloads the last available page. ADMIN uses administrative data; MANAGER/EMPLOYEE use basic data. Archived rows remain excluded. Page state is local to the component; search and URL query synchronization are not implemented yet.
