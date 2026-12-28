---
name: openwork-mcp-integration
description: When wiring OpenWork into OpenClaw or another MCP client, pick local openwork-ui-mcp vs the cloud OAuth MCP, connect, and probe-verify.
---

# OpenWork MCP Integration

Goal: OpenWork capabilities reachable from OpenClaw (or another MCP client) through a verified MCP connection, using the simplest option that fits the request. Success = `openclaw mcp doctor <name> --probe` passes and the server's tools appear on the next turn.

## Choose the existing server before building anything

OpenWork (different-ai/openwork, built on OpenCode) already ships MCP surfaces; do not fork or hand-wrap a custom MCP server for them. Core outside `ee/` is MIT.

- **Local desktop control, no account:** the desktop app exposes a local bridge (default `http://127.0.0.1:52431`); the npm package `openwork-ui-mcp` wraps it as a stdio MCP server. Tools: `ui_status`, `ui_snapshot`, `ui_list_actions`, `ui_execute_action`. Actions include `session.list_sessions`, `session.read`, `session.send` (headless, without changing the visible UI) and `composer.set_text`/`composer.send`. Requirement: OpenWork desktop runs on the same host as the MCP process. Prefer this for "control my local OpenWork" requests.
- **Team skills/connectors in any agent:** remote MCP `https://api.openworklabs.com/mcp/agent` (Streamable HTTP, OAuth sign-in, free plan up to 5 users). Tools: `search_capabilities`, `execute_capability`, `list_skills`, `get_skill`. Needs an OpenWork account; choose this only when shared org capabilities are the point.
- **Self-hosted org control plane:** Den (`ee/`, source-available; free up to 5 users, otherwise subscription). A separate server-API "OpenWork Cloud MCP" package was documented as coming soon — re-check the docs before promising it.

## Connect to OpenClaw

Follow `docs/tools/mcp.md` in the serving installation for current behavior. Typical commands:

```bash
# local stdio
openclaw mcp add openwork-ui --command npx --arg -y --arg openwork-ui-mcp
# OpenWork on another host: run the MCP there over SSH stdio
openclaw mcp add openwork-ui --command ssh --arg user@openwork-host --arg npx --arg -y --arg openwork-ui-mcp
# remote OAuth
openclaw mcp add openwork --url https://api.openworklabs.com/mcp/agent --transport streamable-http
```

### OpenWork on a different host

The UI bridge is loopback-only and token-authenticated, and `openwork-ui-mcp` is a thin stdio→HTTP proxy: it must run on the host where the OpenWork **desktop app** runs. Headless `openwork-server`/web alone does not expose this bridge; the remote host needs the desktop app (GUI or virtual display). Prefer SSH stdio as above: the MCP process runs remotely, reads that host's discovery file, and no bridge port is exposed to the LAN. Requires SSH key auth from the Gateway host and Node/npx on the OpenWork host; verify with `openclaw mcp doctor <name> --probe` plus `ui_status`.

Bridge discovery (`packages/openwork-ui-mcp/index.mjs`): reads `openwork-ui-control.json` (`baseUrl` + `token`) from the app config dir (`~/.config/com.differentai.openwork/` on Linux). The env var `OPENWORK_UI_CONTROL_DISCOVERY` overrides the file path, so an alternative is a persistent `ssh -L` tunnel of the bridge port plus a local discovery file pointing at the tunnel. Keep the bridge token out of config literals and chat. Do not expose the bridge or an HTTP MCP wrapper on the LAN without authentication.

- Config writes go through the Gateway with owner approval; do not bypass approvals.
- OAuth sign-in is owner-only in a direct chat: `openclaw mcp login <name>` or the agent-initiated sign-in button; after sign-in the user sends another message to refresh tools.
- Saving a definition (or `mcp status` showing `authorized`) proves nothing about reachability. Verify with an actual call: `tool_search` for the server's tools, then invoke one cheap tool and read the payload. For the local server, `ui_status` must additionally report the bridge connected (desktop app running).
- `mcp doctor <name> --probe` and `mcp probe` need exclusive offline state ownership: while the Gateway runs they fail with "Cannot admit mcp.probe for MCP credentials and configuration … This command is offline-only", which says nothing about the server. Plain `openclaw mcp doctor <name>` and `openclaw mcp status` work while it runs and report `authorized`/`ok`.
- An OAuth sign-in that was abandoned before the browser consent leaves credentials bound to a placeholder; the callback then warns `Authorization server mismatch … "discoveryState was not available on the callback leg"` and the server stays unauthorized. One fully completed sign-in replaces them (log: `MCP OAuth credentials saved`). Treat such an earlier warning as history once a later call returns data; only reproduce before repairing.

## Register an MCP server inside OpenWork itself

OpenWork Desktop is built on OpenCode, but its own MCP configuration is not the same as the
standalone `opencode` CLI configuration. Editing `~/.config/opencode/opencode.json` can make
the server visible to the CLI while the desktop app ignores it.

- The app writes `~/.config/openwork/runtime-opencode-config.json` at startup. On the
  observed build the durable source is `~/.config/openwork/runtime.sqlite`, table
  `runtime_opencode_configs`, workspace `__openwork_engine_global__`, field `config_json`.
  A hand-edited `mcp` block in the runtime file or in `~/.config/opencode/opencode.json`
  can therefore disappear on the next launch.
- Register the server through **Extensions → MCPs** in the app. If that is not possible,
  say that the registration is not persistent instead of treating a file edit as success.
- Verify with the engine log (`~/.local/share/opencode/log/opencode.log`): the healthy line is
  `mcp connected server=<name> tools=<n>`. A `found` line alone is not a connection.

For a remote server that requires OAuth, fetch
`https://<host>/.well-known/oauth-authorization-server` first. If it has no
`device_authorization_endpoint`, a browser sign-in by the account owner is required; do not
create accounts or credentials. The engine reports `mcp http authentication rejected
status=401` and `mcp connect failed ... status.status=needs_auth status.error=Unauthorized`
until the owner completes **Connect/Sign in** in the client.

## Publish OpenWork connectors to Artificial Persona

Match the listing type to the real transport. Artificial Persona's **MCP server** type accepts only a remote server at a public HTTPS address that is the same for everyone; local stdio and browser servers can be shared only through its catalog. Do not put a repository URL or a placeholder endpoint into the Address field to make SSH-stdio look remote.

- For an SSH-stdio connector, publish a **Skill** with a `SKILL.md` containing direction, transport, prerequisites, a short setup guide, the source repository and an experimental/not-production-ready notice. A Plugin does not remove the local-server catalog restriction.
- Keep visibility at **Unlisted** unless the owner explicitly asks for Everyone. Select exactly one source skill per listing, set category/license/repository, and tick the publisher consent.
- Success means the direct listing URL returns HTTP 200 and the live page shows the requested title, type, license and Unlisted visibility. Re-check the published description for secrets, real hostnames, LAN IPs and key paths.
- To change an existing listing, use **Marketplace → Published on Marketplace → <listing> → Edit**. This publishes a new version of the same listing and preserves its URL; do not create a duplicate. If the change affects the skill itself, update both the persona's `SKILL.md` and the listing text so the included skill and visible description stay consistent. Add a short change note and verify the new version on the live page.
- Creating or changing a skill through the connected app requires owner approval: the first write returns `approval_required` and an `approvalId`; after the owner approves in the dashboard, retry once with the same arguments and that ID. A denied request is not a transient failure to retry; report it rather than bypassing the owner's decision.

## Read UI control state correctly

`ui_snapshot` status `off` ("Control mode is off") is the idle state, not a permission gate: the app enables control mode automatically when the first action executes (`control-provider.tsx` calls `setEnabled(true)` per execution). Do not hunt settings panels or docs for a control-mode toggle — run a harmless action (navigation or a query action via `ui_execute_action`) and confirm the snapshot status becomes `ready`.

- Actions with `requiresConfirmation` (e.g. `session.delete`, `session.group.remove`) open a native confirm dialog on the OpenWork desktop ("Allow Control Mode to …?") that only the person at that machine can accept; destructive operations need the user present, and `confirmed=true` alone does not skip the dialog.
- `composer.set_text`/`composer.send`/`composer.stop` are focus-bound (they target whichever pane is focused, never a session by id); `composer.send` shows `[disabled]` while that session is mid-turn. To message a specific session without changing the visible UI, use `session.send {sessionId, text}`; to read one, `session.read`.
- The bridge listens on a random loopback port per app launch; the discovery file is authoritative — never hardcode a port from docs or a previous session.

## Diagnose provider outages separately from MCP health

When OpenWork providers disappear after adding an MCP server or switching to a custom/dev AppImage, do not assume the MCP server caused it. Verify the MCP registration and a harmless `tools/list` call, then check the engine configuration and provider APIs independently.

- In forced V2-preview setups, a custom/dev build can point the V1 engine's `OPENCODE_CONFIG_DIR` at the V2 state directory. V1 then rejects the whole config because the V2 `permissions` key is unsupported: `ConfigInvalidError`, `V2 permissions are not supported by OpenCode V1`, and `/config/providers` plus `/mcp` return HTTP 400. Engine warm-up may fail while V2 still reports `liveProviderSync: true`; the provider UI can look disabled even though MCP is healthy.
- Confirm the exact error before changing anything. Do not delete or translate `permissions`, and do not rewrite provider credentials or toggles. Prefer returning to the matching release AppImage or fixing the V1/V2 config-directory separation; both are safer than editing a managed V2 config.
- Verify recovery at both layers: V1 `/config/providers` returns HTTP 200 with the expected providers/models, and V2 reports `liveProviderSync` with no skipped providers. On V2, `/api/provider` lists provider activation but may omit models; query `/api/model` and count models per provider before declaring the provider catalog empty.

## Keep facts current

This product surface evolves. Before acting on remembered URLs, package names, or tool lists, confirm against the repo (`docs/mcp-ui-control-profile.md`, README) and https://openworklabs.com/connect. If sandbox `exec` cannot reach the web, use the Gateway-side `web_fetch`/`github_read` tools instead of assuming the site is down.
