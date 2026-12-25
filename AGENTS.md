# AGENTS.md: simpleidea-libs

Open source npm packages by Simple Idea. Rules for every AI coding session. Keep this file under 24,000 bytes (Antigravity cuts off anything longer).

## How to work
- One task from one PRD per conversation. Start a new conversation for the next task.
- Read only the PRD named in the prompt (`docs/prd/NN-*.md`) and the files the task names. Do not read the other PRDs.
- Write a plan of 5 lines or fewer, then edit.
- A task is done only when its "Done when" checks pass. Paste the last 20 lines of the check output, then tick the task in the PRD.
- If a fact is missing (a mapping, a holiday, a Sinhala word), stop and ask. Never invent data.

## Layout
- npm workspaces. One folder per package: `packages/sinhala`, `packages/sinhala-fonts`, `packages/lanka`, `packages/receipt`, `packages/pay`.
- Each package has `src/`, `test/`, `README.md`, `CHANGELOG.md`, `LICENSE` (MIT), `package.json`, `tsconfig.json`.
- The browser tools live in another repo, Simple Idea Labs (`simpleidea-apps`). They install these packages from npm.
- `docs/prd/` holds private planning notes. Git ignores it.

## Code rules
- TypeScript, strict. ESM only. Build with `tsc`; no bundler.
- No runtime dependencies unless the PRD names them. No network calls, no analytics, no telemetry.
- Must run in browsers and in Node 22 or later. Do not use Node-only modules except in `packages/pay`.
- Pure functions. Bad input returns a result with a reason; it does not throw, unless the PRD says so.
- `"sideEffects": false` (CSS files excepted), an `exports` map with types, and `"files": ["dist", "README.md", "CHANGELOG.md", "LICENSE", "NOTICE"]`.

## Checks (cheapest first)
- Types: `npx tsc --noEmit -p packages/<name>`
- One test file: `npx vitest run packages/<name>/test/<file>`
- Before a release only: `npm run build -w packages/<name>`, all tests of that package, `npx publint packages/<name>`, then `npm pack --dry-run -w packages/<name>` and read the file list.

## Licences
- Everything here is MIT. Copy code or data only from MIT, Apache-2.0, CC0 or OFL sources, and add the source, copyright line and licence to the package's `NOTICE`.
- Never copy from GPL packages (`payhere-node` and `payhere-react` are GPL-3.0).
- Never add an FM, DL or Kaputa font file. Their licences have not been confirmed.

## Secrets
- No keys, tokens or real customer data anywhere, including tests. NIC and phone examples must be made up.

## Git
- Small commits on a feature branch. Do not push or publish unless asked. The owner runs `npm publish`.
