import { type Static } from "@earendil-works/pi-schema";
import type { PublishedHook } from "@sigrun/sigrun/extension";
import type { SessionMeta } from "@sigrun/shared/session-meta";
import type { RecallDb } from "./db.js";
import type { Searcher } from "./search.js";
export declare const RecallIndexInput: import("@earendil-works/pi-schema").Schema<{
    id: string;
    kind: string;
    title: string;
    text: string;
    date: string;
    url?: string | undefined;
    class?: "local-only" | "normal" | undefined;
    sources?: string[] | undefined;
}>;
export type RecallIndexInput = Static<typeof RecallIndexInput>;
export declare const RecallIndexOutput: import("@earendil-works/pi-schema").Schema<{
    handle: string;
    class: "local-only" | "normal";
    changed: boolean;
}>;
export type RecallIndexOutput = Static<typeof RecallIndexOutput>;
export declare const RecallRemoveInput: import("@earendil-works/pi-schema").Schema<{
    id: string;
}>;
export type RecallRemoveInput = Static<typeof RecallRemoveInput>;
export declare const RecallRemoveOutput: import("@earendil-works/pi-schema").Schema<{
    removed: boolean;
}>;
export type RecallRemoveOutput = Static<typeof RecallRemoveOutput>;
export declare const RecallSearchInput: import("@earendil-works/pi-schema").Schema<{
    query: string;
    limit?: number | undefined;
    kinds?: ("artifact" | "doc" | "tool" | "turn")[] | undefined;
    model?: {
        provider: string;
        modelId: string;
    } | undefined;
}>;
export type RecallSearchInput = Static<typeof RecallSearchInput>;
export declare const RecallSearchOutput: import("@earendil-works/pi-schema").Schema<{
    hits: {
        handle: string;
        kind: "artifact" | "doc" | "tool" | "turn";
        title: string;
        date: string;
        snippet: string;
        class: "local-only" | "normal";
        provider?: string | undefined;
        id?: string | undefined;
    }[];
}>;
export type RecallSearchOutput = Static<typeof RecallSearchOutput>;
export interface PublishedHooksDeps {
    db(): RecallDb;
    searcher(): Searcher;
    meta(id: number): Promise<SessionMeta>;
    now(): number;
}
/**
 * The extension-to-extension seam: named, schema-validated hooks other
 * extensions call through the core registry (see Task 2's PublishedHook).
 * Docs are keyed (call.caller, call.user, id) so one extension can never
 * overwrite another's record.
 */
export declare function createPublishedHooks(deps: PublishedHooksDeps): readonly PublishedHook[];
