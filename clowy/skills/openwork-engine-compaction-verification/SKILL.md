---
name: openwork-engine-compaction-verification
description: When testing OpenWork engine context compaction, use local models, read-only DB checks, and helper before/after evidence without cloud spend.
---

# OpenWork engine compaction verification

Goal: prove that an OpenWork/OpenCode engine session really compacts its context, while the app keeps running and no cloud model is used. Success is a new completed compaction record plus a measured helper drop on a follow-up run.

## Prepare a zero-cost test

1. Extract the engine CLI from the AppImage into a temporary directory owned by the run. Do not restart or kill the running app. Find the CLI under `resources/sidecars/opencode2`.
2. Run the CLI from the project directory that owns the sessions you want to inspect; `session list` is project-scoped. `run` takes the message as a positional argument — the older `-p` spelling is rejected.
3. Restrict the test to local models. `models` may list only cloud providers. If an existing local Ollama runs on another host, a temporary SSH local forward to that host can expose it on the test machine; verify `/api/tags`, run with `OLLAMA_HOST=127.0.0.1:<port>`, and close the forward afterwards. Pick a model whose context is small enough to fill within the allowed rounds.
4. Create an archived session with a unique title and parse `sessionID` from the JSON event stream. Keep the app, the engine database and the user's existing sessions untouched.

## Baseline and evidence

- Read the engine database only through a read-only URI, for example `file:<path>?mode=ro`. The current tables are `session_v2`, `session_message`, and `session_part`; older `message`/`part` tables can be empty.
- Record `time_compacting`, token counters, message-type counts, and the helper's `/context?session=<id>` before filling.
- Count compaction messages (`session_message.type = 'compaction'`), their `status`, `reason`, token counts, and summary lengths. A new session can already contain a startup compaction with `reason = "auto"`; treat it as baseline, not as proof of a threshold compaction.
- Treat `/compact` sent through `run` as unverified until a new compaction row appears. It can be handled as ordinary prompt text rather than a slash command.

## Fill and verify

1. Send up to eight rounds of roughly 20,000 characters with an instruction to answer only "OK". Use a fresh archived session so prior context does not skew the baseline.
2. After each round, check both the read-only DB and the helper. Stop when the compaction count increases or `time_compacting` becomes non-null.
3. Do not require `time_compacting` to remain set. It can be null after completion; the durable evidence is `status = "completed"`, `reason = "auto"`, the summary text, and `time.created` in the compaction record. A run may end with a signal exit code while the compaction itself completes.
4. Send one short follow-up after the compaction. This is what exposes the reduced context in the helper: compare `used`, `pct`, and `counts.compaction` before filling and after the follow-up. A helper `/usage?session=<id>` read-back can confirm the same values.
5. Report the model, session id, rounds, summary count/length, timestamps, helper before/after values, and cost. Also report when the helper's `limit_source = "pattern"` disagrees with the engine's observed compaction point instead of forcing the two to match.

Clean up only temporary files and the tunnel created for the test. Leave the app running, leave sessions in place, and never open the engine database writable.
