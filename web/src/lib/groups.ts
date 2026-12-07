"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "./api";
import type {
  GroupCreate,
  GroupDetail,
  GroupSummary,
  GroupUpdate,
  InviteCodeOut,
  InvitePreview,
  JoinIn,
  Member,
  MemberUpdate,
} from "./types";

export const GROUPS_KEY = ["groups"] as const;
export const groupKey = (id: string) => ["groups", id] as const;
export const inviteKey = (code: string) => ["invite", code] as const;

/** F14: the waiting room refreshes every 5 s, and when the tab comes back into view. */
export const POLL_MS = 5_000;

/** 4xx answers are final (404 GROUP_NOT_FOUND, INVITE_INVALID...): no retry. */
function retryUnlessClientError(failureCount: number, error: unknown) {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 1;
}

export function useGroups() {
  return useQuery({
    queryKey: GROUPS_KEY,
    queryFn: () => api<GroupSummary[]>("/api/groups"),
  });
}

export function useGroup(id: string, options: { poll?: boolean } = {}) {
  return useQuery({
    queryKey: groupKey(id),
    queryFn: () => api<GroupDetail>(`/api/groups/${id}`),
    refetchInterval: options.poll ? POLL_MS : false,
    refetchOnWindowFocus: true,
    retry: retryUnlessClientError,
  });
}

/** Public preview (R16): a visitor gets it too, so a 401 never redirects. */
export function useInvitePreview(code: string) {
  return useQuery({
    queryKey: inviteKey(code),
    queryFn: () => api<InvitePreview>(`/api/invites/${encodeURIComponent(code)}`),
    retry: retryUnlessClientError,
    meta: { authRequired: false },
  });
}

/** Puts a fresh GroupDetail in the cache and marks the list stale. */
function useStoreGroup() {
  const queryClient = useQueryClient();
  return (group: GroupDetail) => {
    queryClient.setQueryData(groupKey(group.id), group);
    void queryClient.invalidateQueries({ queryKey: GROUPS_KEY, exact: true });
  };
}

export function useCreateGroup() {
  const store = useStoreGroup();
  return useMutation({
    mutationFn: (body: GroupCreate) => api<GroupDetail>("/api/groups", { method: "POST", json: body }),
    onSuccess: store,
  });
}

export function useUpdateGroup(id: string) {
  const store = useStoreGroup();
  return useMutation({
    mutationFn: (body: GroupUpdate) =>
      api<GroupDetail>(`/api/groups/${id}`, { method: "PATCH", json: body }),
    onSuccess: store,
  });
}

export function useDeleteGroup(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>(`/api/groups/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: groupKey(id) });
      void queryClient.invalidateQueries({ queryKey: GROUPS_KEY, exact: true });
    },
  });
}

export function useRegenerateInvite(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      api<InviteCodeOut>(`/api/groups/${id}/invite/regenerate`, { method: "POST" }),
    onSuccess: ({ invite_code }) => {
      queryClient.setQueryData<GroupDetail>(groupKey(id), (old) =>
        old ? { ...old, invite_code } : old,
      );
    },
  });
}

/** R18: my display name and wishlist in this group. */
export function useUpdateMyMembership(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: MemberUpdate) =>
      api<Member>(`/api/groups/${id}/me`, { method: "PATCH", json: body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKey(id) }),
  });
}

/** R19: the admin removes userId, or the caller leaves when userId is their own id. */
export function useRemoveMember(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      api<void>(`/api/groups/${id}/members/${userId}`, { method: "DELETE" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: groupKey(id) });
      void queryClient.invalidateQueries({ queryKey: GROUPS_KEY, exact: true });
    },
  });
}

export function useJoinGroup(code: string) {
  const store = useStoreGroup();
  return useMutation({
    mutationFn: (body: JoinIn) =>
      api<GroupDetail>(`/api/invites/${encodeURIComponent(code)}/join`, {
        method: "POST",
        json: body,
      }),
    onSuccess: store,
  });
}

/** Absolute invite link of a code (P2: https://<domain>/join/<code>). */
export function inviteUrl(code: string, origin = window.location.origin) {
  return `${origin}/join/${code}`;
}

/** "Dec 24" for an ISO date (YYYY-MM-DD). The date has no time zone: format it in UTC. */
export function formatExchangeDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
