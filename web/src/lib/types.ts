import type { components } from "./api-types";

type S = components["schemas"];

/** Shared API types, named after the spec (12.2). */
export type User = S["UserOut"];
export type GroupSummary = S["GroupSummary"];
export type GroupDetail = S["GroupDetail"];
export type Member = S["Member"];
export type MemberPreview = S["MemberPreview"];
export type InvitePreview = S["InvitePreview"];
export type InviteCodeOut = S["InviteCodeOut"];
export type GroupCreate = S["GroupCreate"];
export type GroupUpdate = S["GroupUpdate"];
export type MemberUpdate = S["MemberUpdate"];
export type JoinIn = S["JoinIn"];
export type Reveal = S["Reveal"];
export type RevealReceiver = S["RevealReceiver"];
export type Theme = GroupSummary["theme"];
export type GroupStatus = GroupSummary["status"];

export const THEMES: readonly Theme[] = ["red", "pine", "graphite"];
export const MAX_MEMBERS = 50;
export const MIN_DRAW_MEMBERS = 3;
