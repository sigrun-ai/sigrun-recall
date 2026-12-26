# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.8.2] - 2026-12-26

### Changed

- The index hook's `format: "date-time"` is CHECKED, not annotated: a local `compile` call passes pi-schema's `formats` table, so a non-ISO date is still refused.
- Every schema is built with pi-schema instead of TypeBox. pi-durable 1.5.0 dropped TypeBox for its own library, and 1.12.0's tool and published-hook contracts are typed through `JsonSchema` and validated with pi-schema's `compile`, so the host no longer carries a compatible TypeBox copy. No behaviour change: objects stay open, and the emitted JSON Schema keeps the same shape apart from pi-schema's own rendering of a literal union (`{ enum }` where TypeBox wrote an `anyOf` of consts). `typebox` is no longer a dependency.

## [0.8.1] - 2026-12-26

### Changed

- pi-durable 1.6.1 tagged hook results, so a `beforeCompact` answer is `{ kind: "decline" }` or `{ kind: "summary", summary }` instead of `{ decline: true }` or `{ summary }`. The classification logic — which reason may decline, and when a range falls before the sitting boundary — is untouched.
- pi-durable 1.12.0, pi-ai 1.12.0 and chord 1.12.0, with the declared peers moved to `~1.12.0` and the dev pins to `1.12.0` — the shape a 1.12.0 host requires, since its loader quarantines an extension whose declared peer excludes the running host and treats pi-durable as an EXACT host module.
- The dev toolchain moves with the family: TypeScript 7.1.2 and vitest 5.1.2.

## [0.8.0] - 2026-11-24

### Changed

- pi-durable 1.6.0 (and the chord 1.6.0 it pulls in). chord moved `Context`,
  `Draft`, `JsonValue` and `copyJson` off its root into
  `@earendil-works/chord/context`, `/delta` and `/json`, so imports point
  there; a tool's `execute()` may now return a `ToolPark` instead of a
  result, so callers that annotate or read a result handle the union.
  The declared `@earendil-works/*` peers are raised to `~1.6.0`, which is
  what makes this release installable under a 1.6.0 host.

## [0.7.0] - 2026-11-17

### Fixed
- Attachments-only user messages (typed `""`, e.g. a single `notes.md`)
  now drive the sitting-boundary query and `boundaryText` from their
  attachment names — previously the boundary query was empty apart from
  the conversation name, recall returned nothing useful, and the sitting
  was titled/stored with an empty boundary text. The shared
  `entryQueryText` helper (typed text, trimmed, else space-joined
  attachment names) is now used at the auto-recall, boundary-search,
  boundary-text, and first-sitting sites; the sitting-prompt sites keep
  their typed-text-only form.
- The inject ↔ sittings/request module cycle is gone: `messageKey` lives
  in `src/message-key.ts` and `findUserEntry` in `src/sittings/entries.ts`,
  so the two no longer import each other (a TDZ trap for future consts).
- The query-path embedding budget rises from 800 ms to 2000 ms: the cold
  first call measured 1.4 s from the cluster (2026-11-16) against warm
  0.2–0.6 s, so every run start after idle aborted its embed call
  ("recall: embeddings failed; aborted by the caller") and that turn's
  auto-recall was lexical-only.
- Regression pins (A11): an empty-token query never reaches the embedder
  (the vector arm is skipped), and the all-tokens-dropped FTS test now
  asserts `searchTrigram` is not called as well as `searchPorter`.

### Changed

- The `@sigrun/shared` peer becomes an open floor (`>=0.20.0`) instead of a
  version-line chain (decisions C5); 0.20.0 is the first published line
  carrying the runtime value import (`accessOf`) plus the
  turns/embeddings/session-meta surface this extension imports.
  `check-manifest` enforces the same floor. No runtime change.

## [0.6.3] - 2026-11-15
- The @sigrun/shared peer gains the 0.20.2 line (companion to
  sigrun-core 0.20.2, second re-cut of 0.20.0). No runtime change.

## [0.6.2] - 2026-11-15
- The @sigrun/shared peer gains the 0.20.1 line (companion to
  sigrun-core 0.20.1, the re-cut of 0.20.0). No runtime change.

## [0.6.1] - 2026-11-15
- Release-machinery only: the v0.6.0 tag tested against the then-
  unreleased core (the shared helpers this release imports exist only
  in core 0.20.0); CI now tests against core main during the train.
  Identical code to 0.6.0.

## [0.6.0] - 2026-11-15
- Recognise `sigrun.user` input entries (attachments recorded on the
  entry) via the shared `isUserInput` helper.
- The automatic-recall query is BOUNDED: at most 32 tokens of at most 64
  characters each, deduplicated case-insensitively, matched with FTS5
  OR (was: implicit AND of every whitespace token — a large message
  built a thousands-phrase query whose native allocation could exceed
  the container limit; this is the OOM fix for attachment-heavy
  messages). A query whose every token is dropped issues no FTS MATCH.
- The query is built from the newest user message's TYPED TEXT (one
  descending page lookup; attachments-only messages search their file
  names); the vector arm embeds the same bounded text.
- Attachment bodies stay out of the index: only each attachment's
  marker line (file name, type, size) is indexed, so file names stay
  searchable and read-time re-derivation is deterministic.
- Peer floors: `@sigrun/shared` gains 0.20.0, `@sigrun/sigrun`
  >= 0.20.0.

## [0.5.2] - 2026-11-15

### Fixed
- The embedding sweep reads each source entry ONCE per pass. `embedPending`
  resolved the entry for every passage row, so a large attachment entry
  (6.5 MB, 3,352 passages) was re-read and re-parsed once per row and
  exhausted the host's heap during the boot-time backfill — sigrun
  crash-looped. The pass now groups by source entry and releases each one
  before the next, keeping the peak at one entry rather than a cache.

### Changed

- The `@sigrun/shared` peer gains the `0.18.0` line.

## [0.5.1] - 2026-11-14

### Fixed
- A `load_skill` result is never externalized. A skill is instructions the
  model must follow whole; cutting a large one to a 6 KiB head made the model
  page the rest with `recall_open` and left the warden building skill cards
  from partial rules.

## [0.5.0] - 2026-11-12

### Added
- Long conversations are divided into sittings after a sufficiently long pause
  and enough accumulated history. New requests retain the current sitting and
  previous exchange, with a table of contents and recall making earlier
  sittings reachable without keeping their full history in context. Includes
  an offline Hermes eval harness (`scripts/sittings-eval.ts`) for return counts
  and context-token distributions.
- Sitting titles, table-of-contents lines and transcript dividers are added
  where the core supports `setAutoName` and `markContext`; compaction stays
  within the current sitting and never re-summarizes earlier sittings.

### Changed

- Automatic recall in a fork no longer re-injects the fork's own inherited
  history: material already in context is excluded. Pre-boundary material from
  the conversation and its ancestors remains recallable.
- Embedding models are now resolved per owner. The existing backfill vectors
  step enumerates item owners, embeds each owner's pending items with their
  effective model (and ownerless items with the system default), and prunes
  old-model vectors only after that owner's coverage is complete. Failed
  embedding calls leave every existing vector intact.
- Semantic search embeds with the caller's effective model and scans only
  that caller's vectors; users without an override share the system model.
  Coverage/model selection is cached per user, so concurrent searches and
  one user's model switch cannot cross-contaminate another user's results.
- Local-only material now follows the admin's per-extension locality switch
  through `host.models.isLocal(provider/model)`. The per-user
  `localProviders` setting and all owner/provider allowlist reads are gone;
  normal items remain readable by every model, while local-only and unknown
  classes require a model whose full provider/model id is local. Requires
  sigrun 0.15.0 or newer; the `@sigrun/shared` peer range now includes
  0.14.0 and 0.15.0.
- At factory start, each user whose raw settings still contain a non-empty
  `localProviders` list receives one `recall.local-providers-moved` notice,
  then the key is removed from that user's stored settings. Removing the key
  is the migration record, so the notice does not repeat on later boots.
- The extension result declares the display title `Recall`.

## [0.4.0] - 2026-11-10

### Changed

- Declare recall's settings as JSON Schema through `host.settings.declare`, so
  the settings page is a generated form instead of a JSON box: the shared
  `externalizeBytes` and the per-user `autoRecall` / `localProviders`. The
  hand-written parser (`src/config.ts`) is gone — core applies the same
  defaults (`24576`, `true`, `[]`) and repairs a malformed stored value to
  them, with a load-time warning and an admin notice instead of a
  `console.warn`. Requires sigrun 0.13.0 or newer; the `@sigrun/shared` peer
  floor rises to `0.13.0`.
- The per-user settings are read through the declared handle at REQUEST time,
  never in the factory body, so an edited user setting applies without a
  restart (`x-sigrun-apply: "live"` on both keys).
- **Posture change:** a malformed `localProviders` entry used to discard the
  whole list; core repairs at the smallest failing node, so only the bad entry
  is dropped and the rest of the list keeps working. The exported `UserRecallSettings` now types `localProviders` as a mutable array (type-only; it was `readonly string[]`).

### Removed
- The `embedding` settings group is no longer declarable: embeddings come from
  `host.embeddings`, and the group is read only by the 0.3.0 migration (the v4
  vector label and the one-per-boot "embeddings moved to a provider" notice).
  A file that still carries it loads unchanged — the key survives as a stored
  key the schema does not declare.

## [0.3.0] - 2026-11-09

### Changed

- Recall embeds through sigrun's core embedding registry instead of its own
  `embedding` settings block: `host.embeddings.embed` with the live
  `embeddingModel` default, the query path's 800 ms budget, and core's
  local-only gate. `src/embed.ts`, the `embedding-api-key` secret and the
  `embedding` settings block are gone (requires sigrun 0.12.0, the release
  carrying `host.embeddings`; the `@sigrun/shared` peer floor rises to
  `0.12.0`).
- Vectors are keyed by model, so a model switch never loses the old index:
  the sweep re-embeds into the new model in the background while queries keep
  using the previous model's vectors, and the old rows are dropped only once
  the new model covers every item. Queries use the newest model whose coverage
  is complete, falling back to the current default.
- Local-only items are submitted with `confidentiality: "local-only"`; a model
  core does not trust for local material leaves them lexical instead of
  embedding them. Capture-time embedding sends two calls per page, one per
  confidentiality class, and stores each vector under the model the provider
  returned.

### Added
- One notice per boot for the primary admin when recall's settings still carry
  the dead `embedding` block: which model the block named, whether the existing
  vectors were kept (labelled `openai/<model>`) or are re-embedded, and that
  `embeddingModel` plus an OpenAI credential must be set.

## [0.2.1] - 2026-11-08
- CI: test against the latest released core (core-ref: release). No code change.

## [0.2.0] - 2026-11-08

### Added
- Deleted conversations are not recalled: search and auto-recall exclude
  conversations marked deleted, and stored injections forget deleted
  sources too (requires sigrun core's deleted-conversations release;
  older cores never mark conversations deleted, so nothing changes for
  them).

### Changed

- peer pi-durable/pi-ai/chord ~1.5.0 (requires sigrun 0.11.0).

### Fixed
- afterTool skips results of calls that never ran (pi-durable 1.5.0 hook semantics).


<!-- Pin note: the published-hooks seam requires core ≥ 0.9.0 (the
     release carrying `host.publishedHooks`) and the embeddings swap
     requires core ≥ 0.12.0 (the release carrying `host.embeddings`; this
     line's `@sigrun/shared` peer floor). This repo's dev link tracks
     core's main directly; an older core leaves recall lexical-only
     rather than erroring. -->

### Added
- Published hooks `recall.index`, `recall.remove` and `recall.search`: the extension-to-extension seam that lets other extensions store, delete and search user-owned documents. Documents are keyed `(caller, user, id)`; a stored document's class is the strictest of its declared class and the classes of its existing `sources`; search without a user returns no hits and without a model surfaces only `normal` items.
- User-owned documents (schema v3): documents with no conversation, surfaced in search
  (`recall_search` kind `"record"`), `recall_open` (`d:` handles), auto-recall and the
  embedding sweep — owner-private through the audience rule at every egress, `local-only`
  docs only embedded by local endpoints. Ordered v2→v3 migration preserves item ids and
  FTS rows; v1 databases migrate through too.

### Fixed (0.1.5, folded into this line)
- The `@sigrun/shared` peer accepts every line since the runtime value imports landed
  (`0.5.0 || 0.6.0 || 0.6.1 || 0.7.0 || 0.8.0`). It was pinned to a bare `0.5.0`, so a
  host running any later 0.x read as unaccepted even though the contract is unchanged —
  the host links its own copy, so the declaration only ever expressed intent.

## [0.1.4] - 2026-11-04

### Fixed
- The shutdown drain is bounded by a hard deadline: a capture-embedding fetch that never
  settles can no longer hang the drain (each round races `Promise.allSettled` against the
  remaining time, and the race's timer is cleared so fast settles leave no live timer).
- Parked-minors rollup: embedPending readback matches the embedding's `blockIndex`;
  dead `void vectorIndex` statements removed; uncaught `entry()` rejections handled;
  byte-slicing never splits a codepoint; join separators counted against the byte cap;
  `--limit` validated; `as never` casts removed; the CLI/convert source lists and the
  userSettings closure deduplicated (full per-item ledger in the pass notes).

[0.1.4]: the polish-pass release; includes all of 0.1.3's line (the version was
minted at the pass's start from the 0.1.2 drain work).

## [0.1.3] - 2026-11-03

### Added
- The search route accepts `?exclude=<conversationId>` so callers can reproduce auto-recall's exclusion of the current conversation (eval fidelity).
- The eval harness (`scripts/recall-eval.ts`) supports a per-pair `exclude` field with client-side filtering, and over-fetches when excluding so filtered hits don't consume the top-k window.

### Fixed
- (from polish wave 1, 0.1.2) The shutdown drain is bounded and its race timer clears on fast settles.

## [0.1.2] - Unreleased

### Fixed
- Bound the shutdown drain: each round races `Promise.allSettled(pending)` against a timer for the remaining budget, so a capture whose embedding fetch never settles can no longer hang `harnessShutdown` past the 30s deadline; the database still closes.
- Automatic recall degrades to lexical search when settings/embedder resolution fails transiently and retries on the next turn instead of permanently losing semantic search for the process lifetime.
- `embedPending` now matches pending passages on `blockIndex` as well as message and offset, so a wrong block can no longer be silently vectorized with another block's text.
- Injection blocks no longer split a UTF-8 codepoint when truncating snippets to the byte budget, and the header, join separators, and ellipsis now count against the 1536-byte snippet budget.
- `recall_open`'s neighboring-turn rendering truncates at the byte cap without splitting codepoints and counts the join separators against the cap.
- The Hermes import CLI validates `--limit` as a positive integer and reuses the converter's exported root-source list instead of a duplicated inline copy.
- The artifact store is created once per process instead of on every externalization/search call, and the backfill sweep uses typed `ConversationId`/`EntryQuery` casts instead of `as never`.

## [0.1.1] - Unreleased

### Fixed
- Version bump only: 0.1.0 was occupied by a registry-side staging artifact and is permanently unavailable; this is the initial published release.

## [0.1.0] - Unreleased

### Changed (release pinning)
- `@sigrun/shared` is pinned as a peer at `0.5.0` (runtime VALUE imports — `accessOf` — ride the peer, with the dev `file:` link to core's workspace, the ext-gateway family posture).
- `@sigrun/sigrun` stays the development `file:../sigrun` link (types-only consumption; core 0.5.0 carries C1 on the registry — but this repo never imports it at runtime, so no pin is needed for installs).

### Added
- Idempotent capture of conversation turns, tool calls/results, and whole large tool results with redacted porter/trigram indexes.
- Live audience and confidentiality enforcement, optional semantic embeddings, and bounded recency-ranked search.
- Replay-safe `recall_search`/`recall_open` tools and byte-stable request-only automatic recall.
- Rotating, resumable backfill cron task plus user search and admin sweep routes.
