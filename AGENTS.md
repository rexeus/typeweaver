# TypeWeaver

TypeWeaver generates typed clients, servers, validators, and OpenAPI documents from one API contract
in TypeScript and Zod. The packages are public on npm, so other people's builds depend on them.

## Commands

- Build before you test: many tests and `docs:check` run the built CLI. After a build that recreates
  the CLI, run `pnpm install --frozen-lockfile` again; the binary links are missing until then.
- One test file: `pnpm --filter @rexeus/typeweaver exec vitest --run __test__/specLoader.test.ts`
- Regenerate the fixtures: `pnpm --filter test-utils run test-project:gen`
- The full gate is `pnpm verify:architecture-contracts`. It is slow and includes the tests, the
  packed consumers, and `docs:check`. CI runs it on every pull request.

## How we build

- One contract, many plugins: a plugin reads the normalized spec and never interprets the authored
  one again. What a plugin cannot represent it reports with a stable issue code. It does not widen
  or guess.
- The same spec and config give byte-identical output. No timestamps, no order that depends on the
  filesystem or on concurrency.
- Generated files are never edited by hand, `packages/test-utils/src/test-project/output` included.
  Change the generator or template and regenerate. An unexpected diff there is a finding.
- Files are written through the generator context, which keeps them inside the output directory and
  publishes them atomically. Concurrent runs share no state.
- Input from outside starts as `unknown` and is validated at the boundary. Public types do not fall
  back to `any`.
- Effect stays optional: core, generated clients, Hono, and the Fetch server work without it. Do not
  let an Effect import or peer dependency reach their users.

## Effect

The baseline is Effect 3, not 4. The two APIs differ and recalled code often mixes them; look things
up in the pinned source at `.repos/effect` (`pnpm prepare` fetches it) and do not edit it.

## Limits

- A change to a public contract needs a changeset that says what users have to change. That covers
  exports, CLI flags and reports, issue codes, and generated output. While we are at 0.x a breaking
  change is `minor`; never write `major`.
- The owner decides about publishing, a new runtime dependency, wider peer ranges, and changes to
  the release workflow, which holds the npm publishing rights.
- Never loosen the path checks, the output lock, or the clean guard to make a case work. They
  protect the user's files.

## Fit the work to the change

What could break, and who would notice, decides how much you check. For a removal, a text, a style,
a rename, or a fix in one place: make it, run the checks of the files you touched, read your diff
once, and let CI run the rest. Run `pnpm verify:architecture-contracts` once on the finished change
when behaviour changes across packages. Take your time where a mistake is expensive: public
contracts and generated output, path safety and cleaning of the output directory, request
validation, and the release workflow. Stop checking when no result would change what you do next.

## Text

Code says what it does: no comments, no documentation beyond the READMEs and this file. Decisions
belong in the pull request. The package READMEs are the npm pages. Their marked examples are checked
by `pnpm docs:check`; keep them short.
