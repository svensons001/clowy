---
name: artificial-persona-marketplace-publish
description: Publish a Skill, MCP server, Persona, Plugin, or Bundle listing on the Artificial Persona Marketplace with correct type, visibility, and approval checks.
---

# Artificial Persona Marketplace Publish

## Requirements

- Use a dashboard signed in as the publishing user.
- Never include real secrets, internal hostnames, LAN IPs, or private paths in listing text.
- Do not choose \"Everyone\" unless explicitly authorized. Default to \"Unlisted (anyone with the link)\".
- Confirm publisher name (e.g. Sven) is selected.
- Set consent checkbox before publishing.
- For any skill file change, resolve owner approval first.

## Publish Skill

1. Create `/skills/<slug>/SKILL.md`, then wait for approval if required.
2. In Marketplace → Publish, select type Skill and choose the correct persona and skill.
3. Set title, summary in one sentence, category, license, GitHub/source repo, and description.
4. The description field renders plain text, not Markdown.
5. Set any optional fields only if needed.
6. Set Unlisted visibility unless Everyone is authorized.
7. Set publisher and consent checkbox.
8. Click Publish once; do not repeat on apparent failure.

### Publish MCP Server Instead

MCP server listings require remote servers answering at public HTTPS addresses. Local stdio servers cannot be published with that type, even if the listing files correctly. If the provider is SSH stdio, publish it as a Skill with the SSH/stdio setup encrypted and working hours notes.

### When Approval Is Pending

Approve one card at a time, by its element reference and only after confirming its content. Do not approve or deny multiple approvals at once.

## Verify

1. Open the published URL directly.
2. Confirm type, category, license, publisher, visibility, and version.
3. If rechecking soon after publish, append a cache-busting query parameter.