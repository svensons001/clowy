---
name: artwork-scoped-iteration
description: Iterate rendered artwork under 'change only X' briefs: script re-render, pixel proofs of confinement and zone-luma targets, version backups.
---

# Scoped artwork iteration with pixel proofs

Goal: revise a scripted renderer's output (cover/artwork) under a brief that changes only one element ("nur TEXT", "nur Bottomline", a pivot) and reports numeric self-proofs before delivery. Success = the requested change is present, everything outside the edited zone is pixel-identical to the approved baseline, and every reported number is measured from the delivered file.

## Render and baseline discipline
- Keep the artwork as a reproducible script (Pillow/numpy in a Docker image); each iteration re-renders the whole image from the script, never patches pixels of the delivered file.
- Before overwriting outputs, copy the current approved file to a comparison baseline (e.g. /tmp/prev.png) and, on a direction pivot, keep a named backup copy of the superseded version in the artifacts dir.
- When orchestrated via n8n (webhook → SSH render → readback), follow the n8n provisioning skill for activation and execution pinning; the proofs below run on the finished artifact, not mid-write.

## Confinement proof for "change only X"
- Measure old↔new on the full image: Pearson correlation and mean absolute difference outside the edited zone (zone box plus a margin covering glow/blur spill). Accept only corr ≈ 1.0 and diff ≈ 0.0 there; also report max diff outside the zone to show the edit is confined.
- For text-content changes, prove the string without OCR: ink bounding box (columns/rows above local background + threshold) width and the column-profile glyph-cluster count must match the intended text (e.g. 4 clusters for "SVEN"); a longer old string shows a wider box and more clusters. Confirm legibility with one visual inspection.
- Report zone metrics (mean luma, ink pixels) before/after from the same fixed zone boxes; define boxes once and reuse them for both measurements.

## Look up the case
- Need arc/typographic composition details → [compositing-arc-typography](references/compositing-arc-typography.md)
- Need graded variant sets from a photo → [graded-variant-sets](references/graded-variant-sets.md)
- Need figure‑in‑scene composition → [figure-in-scene-composition](references/figure-in-scene-composition.md)
- Need zone‑luma/alpha handling, IP‑clean pivots, or metadata cleanup → [advanced-handling](references/advanced-handling.md)
