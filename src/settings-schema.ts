/**
 * Recall's declared settings (settings rework): the shared
 * `externalizeBytes` and `sittings` keys and the per-user `autoRecall`
 * and `sittings` settings, as JSON Schema. Core generates the settings page
 * from this file
 * and checks every save against it, so the schema is the single source of
 * the defaults and of the malformed-value repair that the deleted
 * `resolveSettings`/`resolveUserSettings` parsers performed by hand.
 *
 * Two schemas, matching who reads the key:
 *
 * - **shared** (`settings/recall.json`) — `externalizeBytes`, the size at
 *   which a complete tool result is stored whole and replaced in model
 *   output by a head, outline and handle; `sittings`, which controls how
 *   past conversation sittings are detected.
 * - **per user** — `autoRecall`, which decides whether one directory
 *   user's requests are augmented, and `sittings`, which includes earlier
 *   sittings of the current conversation in recall. Locality comes from the
 *   admin's provider switches through `host.models.isLocal`, never from a user
 *   settings key.
 *
 * The OLD `embedding` group is deliberately NOT declared: embeddings come
 * from core's registry (`host.embeddings`), so a model, endpoint, locality
 * flag or timeout in a settings file cannot affect anything. A stored
 * `embedding` key therefore survives as an unknown key (the Advanced pane
 * lists it), and `legacy-embedding.ts` reads it off the raw file for
 * two migration concerns only.
 */

import { bool, int, obj, type Static } from "@earendil-works/pi-schema";

/**
 * Widen a TypeBox schema to the host's structural JSON-Schema contract
 * (`SettingsJsonSchema = Readonly<Record<string, unknown>>`): TypeBox's
 * TObject carries no string index signature, but every schema it builds
 * IS a plain JSON object. The `Static` type stays on the original.
 */
/**
 * Widen a pi-schema schema to the host's structural JSON-Schema contract
 * (`SettingsJsonSchema = Readonly<Record<string, unknown>>`).
 *
 * The annotation is load-bearing for DECLARATION EMIT as well as for the host
 * contract: pi-schema brands its schemas with a private `STATIC` symbol, which
 * `tsc --declaration` cannot name in an exported const (TS4023). Naming the
 * type here gives the emitted .d.ts something it can write.
 */
function asJsonSchema<T extends object>(schema: T): T & Readonly<Record<string, unknown>> {
	return schema as T & Readonly<Record<string, unknown>>;
}

/**
 * The host contract for an exported schema.
 *
 * `tsc --declaration` cannot name pi-schema's private `STATIC` brand on an
 * exported const (TS4023), and annotating the const itself would erase the
 * schema's `Static` type at every use. So the const keeps its inferred type and
 * the emitted .d.ts names THIS alias instead.
 */
export type SettingsJsonSchema = Readonly<Record<string, unknown>>;

/** The shipped threshold, 24 KiB — the deleted parser's fallback. */
/**
 * The `x-sigrun-*` keywords are sigrun's own settings contract: the settings
 * form reads them, and pi-schema's `Annotations` type names none of them.
 * Merging them into that interface widens what every builder accepts, so the
 * schema below reads exactly as its JSON does — no cast, and `Static<...>`
 * keeps describing the settings object.
 */
declare module "@earendil-works/pi-schema" {
	interface Annotations<T = unknown> {
		"x-sigrun-apply"?: "live" | "restart";
		"x-sigrun-summary"?: readonly string[];
		"x-sigrun-key"?: string;
		"x-sigrun-env"?: string;
		"x-sigrun-overridable"?: boolean;
		"x-sigrun-model"?: string;
		"x-sigrun-inherit"?: boolean;
	}
}

export const DEFAULT_EXTERNALIZE_BYTES = 24_576;

export const RECALL_SETTINGS_SCHEMA = (obj({
	externalizeBytes: int({
		title: "Externalize bytes",
		description:
			"Complete tool results larger than this are stored whole under artifacts/ and replaced in model output by a head, outline and handle. Truncated or spilled output is never externalized.",
		// The old parser honoured any INTEGER above zero and fell back to
		// 24576 for everything else, so the bound is the same `> 0`.
		minimum: 1,
		default: DEFAULT_EXTERNALIZE_BYTES,
		// Read per afterTool call.
		"x-sigrun-apply": "live",
	}),
	sittings: obj({
		minGapMinutes: int({
			title: "Minimum gap (minutes)",
			description:
				"Minimum idle gap between messages that starts a new sitting.",
			minimum: 1,
			default: 60,
			"x-sigrun-apply": "live",
		}),
		minHistoryTokens: int({
			title: "Minimum history tokens",
			description:
				"Minimum estimated history tokens before sittings are computed.",
			minimum: 0,
			default: 8000,
			"x-sigrun-apply": "live",
		}),
	}, {
		title: "Sittings",
		description: "Controls how past conversation sittings are detected.",
		default: { minGapMinutes: 60, minHistoryTokens: 8000 },
		"x-sigrun-apply": "live",
	}),
}, { open: true }));

export const RECALL_USER_SETTINGS_SCHEMA = (obj({
	autoRecall: bool({
		title: "Automatic recall",
		description:
			"Add bounded, clearly marked reference material from your past conversations to each new user message. Earlier sittings of the current conversation are included; job runs are always excluded.",
		default: true,
		// Read per request.
		"x-sigrun-apply": "live",
	}),
	sittings: bool({
		title: "Sittings",
		description:
			"Include earlier sittings of the current conversation in recall.",
		default: true,
		// Read per request.
		"x-sigrun-apply": "live",
	}),
}, { open: true }));

export type RecallSettings = Static<typeof RECALL_SETTINGS_SCHEMA>;
export type UserRecallSettings = Static<typeof RECALL_USER_SETTINGS_SCHEMA>;
