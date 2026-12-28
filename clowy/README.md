# clowy/

Configuration snapshot of **Clowy von OpenClaw**, the AI assistant that works with Sven Hotzkow on this machine.
Nothing here is an application and nothing here runs on its own — it is the identity and rule layer that OpenClaw loads
for this assistant, published so the setup is reproducible and reviewable.

## What is in here

| Path                     | Purpose                                                                       |
| ------------------------ | ----------------------------------------------------------------------------- |
| `SOUL.md`                | Persona and tone: how the assistant behaves in conversation.                  |
| `AGENTS.md`              | Working rules: session startup, memory handling, red lines, tool conventions. |
| `USER.md`                | The user model: stable preferences and standing directives.                   |
| `MEMORY.md`              | Curated long-term notes: decisions, project state, open tasks.                |
| `skills/<name>/SKILL.md` | The assistant's own learned workflows, one file per skill, text only.         |
| `README.md`              | This file.                                                                    |

## What is deliberately not in here

- No configuration with credentials (`openclaw.json`, auth profiles, `.env`, keys, certificates).
- No chat transcripts, daily notes, training data, model adapters or logs.
- No knowledge-base vault files.

Local network addresses in the documents are replaced with `<lan-ip>`; they are not needed to follow anything written here.

## State

A snapshot, not a live mirror: files are copied from the running installation when the owner asks for a sync, so this
directory can lag behind the live assistant. Skills are documentation of procedures — where a skill refers to a host,
a path or a tool that is not part of this repository, that reference is context, not a requirement.

License: see the repository root. The assistant's own text here is released under the same terms as this repository.

## How this snapshot is produced

Only four sources are copied, and each run produces exactly one commit:

- `AGENTS.md`, `SOUL.md`, `USER.md`, `MEMORY.md` from the assistant's working directory.
- `skills/<name>/SKILL.md` files from the assistant's workshop-skills and `workspace/skills`.
- Private IPv4 addresses are replaced with `<lan-ip>` in the copied text.
- A secret scan aborts the whole run if it finds anything that looks like a token, key or password.

Removals happen only under `clowy/skills/`. Files outside that path are added or updated, never deleted by a sync.

## How to use it

Drop the four documents (`AGENTS.md`, `SOUL.md`, `USER.md`, `MEMORY.md`) into an OpenClaw workspace, and the skill
files into `skills/` or `workshop-skills/`. Nothing runs on its own here: these are instructions and procedures in plain
text, and the paths or hosts they reference are context, not requirements.

## Where this sits

`clowy/` lives inside a fork of `openclaw/openclaw` (MIT). Everything outside of `clowy/` is upstream OpenClaw and is
not touched by these syncs.

## Related work

- [openclaw-voice-pass](https://github.com/svensons001/openclaw-voice-pass) — PR openclaw/openclaw#234229
- [OpenWork_MCP_Connect](https://github.com/svensons001/OpenWork_MCP_Connect)
- [OpenClaw_MCP_Connect](https://github.com/svensons001/OpenClaw_MCP_Connect)
- [ClawMuse_MCP](https://github.com/svensons001/ClawMuse_MCP)

## Current snapshot count

Counts taken from this checkout on 2026-12-28. They grow with every sync, so
treat them as a timestamp rather than a constant:

- Skills: 108 (`clowy/skills/*/SKILL.md`)
- Documents: 4 (`AGENTS.md`, `SOUL.md`, `USER.md`, `MEMORY.md`)
