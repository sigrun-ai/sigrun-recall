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
import { type Static } from "@earendil-works/pi-schema";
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
export declare const DEFAULT_EXTERNALIZE_BYTES = 24576;
export declare const RECALL_SETTINGS_SCHEMA: import("@earendil-works/pi-schema").Schema<{
    externalizeBytes: number;
    sittings: {
        minGapMinutes: number;
        minHistoryTokens: number;
    };
}>;
export declare const RECALL_USER_SETTINGS_SCHEMA: import("@earendil-works/pi-schema").Schema<{
    autoRecall: boolean;
    sittings: boolean;
}>;
export type RecallSettings = Static<typeof RECALL_SETTINGS_SCHEMA>;
export type UserRecallSettings = Static<typeof RECALL_USER_SETTINGS_SCHEMA>;
