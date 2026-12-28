# Changelog

## 0.2.10

- Support DSH 0.4.x: `engines.dsh` widened from `<0.4.0` to `<0.5.0`. Verified on **DSH 0.4.0-rc.1**: both rows are active, `copilotkit_selfcheck` is healthy (both skills registered, 7/7 MCP tools, docs server reachable), and the self-check route is still behind DSH's webserver authentication (an anonymous POST returns 401). The 0.4 upgrade guides reach no surface this bundle uses.
- 2026-12-28 upstream review: the official skills under `CopilotKit/CopilotKit/skills` are unchanged since our pin (`75d5105e6ce9`; last skills commit `7da500e9`, 2026-11-17), so the vendored bodies stay as-is. The docs MCP still serves the same 7 tools; the npm CLI moved 5.1.0 → 5.2.0 with no change to the commands the addendum lists.

## 0.2.9

- 2026-12-22 upstream review: the official skills under `CopilotKit/CopilotKit/skills` are unchanged since our pin `75d5105e6ce9` (last skills commit `7da500e9`, 2026-11-17), so the vendored bodies stay as-is. The docs MCP still serves the same 7 tools, and the npm CLI moved 4.38.0 → 5.1.0 with its existing commands (`verify`, `init`/`create`, `onboard`, `login`, `project`, `license`, `framework list`) intact.
- The `copilotkit-cli` addendum now names the new 5.x commands — `migrate` (v1 → 2.0 codemod, `--dry-run` first), `skills install`, `typegen`, `channels`, `integrations`, `local` — so agents point at them instead of hand-rolling a migration.
- Re-verified on DSH 0.3.0-rc.4: self-check healthy (both skills registered, 7/7 MCP tools, server reachable).

## 0.2.8

- Verified end to end on **DSH 0.3.0-rc.2**: both rows active, `copilotkit`/`copilotkit-cli` skills in the catalog, `copilotkit_selfcheck` callable, all 7 `mcp__copilotkit__*` tools registered, the docs server reachable, the `plugins.detail.section` occupant active, and the self-check route now behind DSH 0.3's own webserver authentication (401 for anonymous requests; the plugin's explicit `ctx.connection.requestRejection` stays as the 0.2.x fallback).
- `dsh.engines.dsh` widened from `<0.3.0` to `<0.4.0` so fresh installs pass the requirement check on the 0.3.x line (0.3.0-rc.1 note: its Node floor is 24.22.3 / 26.13.1, supplied by DSH itself; this bundle has no native dependencies).

## 0.2.7

- Skills (`copilotkit`, `copilotkit-cli`), the `copilotkit_selfcheck` tool, the prompt section, and the self-check route now all register when their service becomes available (`ctx.inject(['skills'|'tools'|'systemPrompt'|'webServer'], ...)`). DSH 0.2.2-rc.5's preset composition mounts these services after bundle rows, so on a fresh start the 0.2.6 code silently skipped the three non-webServer registrations — the bundled skills and the tool were missing from sessions until now.
- Vendored CopilotKit skills re-synced to upstream (commit 75d5105e6ce9): the only change is the fixed docs link `/prebuilt-components/chat` in `copilotkit/SKILL.md`.

## 0.2.6

- The self-check HTTP route is registered when the `webServer` service becomes available (`ctx.inject(['webServer'], ...)`) instead of checking `ctx.get('webServer')` once during `apply`. The service belongs to the preset composition, which mounts after bundle rows, so on a fresh DSH start the old code silently skipped the route — the detail-page button then returned 404/405 — while an install-time HMR reload happened to find the service and worked.

## 0.2.5

- `/copilotkit/selfcheck` now applies the Host's connection checks: the handler first calls `ctx.connection.requestRejection({ headers })` (Host/Origin validation plus browser authentication) and returns 401/403 when the app itself would refuse the request. A `webServer.register` route otherwise has no DSH access check. The connection service is optional, so the route still works where it is absent.
- The catalog description no longer needs the "HTTP routes have no DSH access check" caveat (maintainer fkysly's review note on the market PR).

## 0.2.4

- The detail-page flow can now **repair version shadows**: when a profile-installed copy of `@deepseek-ai/dsh-mcp-client` shadows the DSH-shipped package at a different version, an explicit **Align & repair** button aligns the profile dependency using DSH's bundled node + pnpm (no store clashes), then asks for a full DSH restart.
- `copilotkit_selfcheck` reports the shadow versions; the agent tool stays read-only.

## 0.2.3

- Row ids are namespaced (`dsh-copilotkit`, `dsh-copilotkit-docs`) so they can no longer collide with other bundles' rows or stale overrides; repair still finds the pre-0.2.3 ids.
- Self-check detects a profile-installed `@deepseek-ai/dsh-mcp-client` that shadows the DSH-shipped copy at a different version (seen with `dsh-mcp-connector` pinning 0.2.1-rc.3 on DSH 0.2.2) and names the fix.

## 0.2.2

- README: the kit is introduced as a "CopilotKit developer knowledge connector"; the non-essential sections (cost/privacy, skill updates, development, publishing) moved out of the front page; the self-check sections are rewritten in plain language (English and Chinese).

## 0.2.1

- The plugin's own display name is **dsh-copilotkit**, not the official "CopilotKit" product name; the install section no longer points at the product name.
- README leads with what the kit provides and how to use it, followed by the DSH install steps.
- Clarified install specs: GitHub now, npm `dsh-copilotkit` once the npm release exists.

## 0.2.0

- Detail-page **Check & repair** button (`plugins.detail.section` → same-origin `POST /copilotkit/selfcheck`).
- Automatic repair through official APIs: retry skill discovery, enable a disabled `copilotkit-docs` row, restart a stale connection (`pluginManager.setPluginEnabled`); the reachability probe retries three times and a network blip never restarts the row.
- Failures reported the official way: plugin-manager `ManagementError` codes, Host log, inline error, and the standard `Toast` banner.
- `copilotkit_selfcheck` model-facing tool (read-only).
- Publishable package: `dsh-copilotkit` on npm/GitHub, `publishConfig`, market submission template, CI on macOS/Windows/Linux, release workflow, cross-platform asset paths.

## 0.1.0

- Official `copilotkit` and `copilotkit-cli` agent skills, vendored verbatim and pinned by `skills.lock.json`.
- `copilotkit` docs MCP server (`https://mcp.copilotkit.ai/mcp`) through `@deepseek-ai/dsh-mcp-client`, 7 tools.
- Short lookup-first system-prompt section; bilingual locale, icon, README.
