"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { GROUPS_KEY, groupKey } from "./groups";
import type { GroupDetail, Reveal } from "./types";

function useStoreDetail() {
  const queryClient = useQueryClient();
  return (group: GroupDetail) => {
    queryClient.setQueryData(groupKey(group.id), group);
    void queryClient.invalidateQueries({ queryKey: GROUPS_KEY, exact: true });
  };
}

/** R20: the admin starts the draw. 409 NOT_ENOUGH_MEMBERS / GROUP_DRAWN. */
export function useStartDraw(id: string) {
  const store = useStoreDetail();
  return useMutation({
    mutationFn: () => api<GroupDetail>(`/api/groups/${id}/draw`, { method: "POST" }),
    onSuccess: store,
  });
}

/** R21: the admin cancels the draw (RG15). 409 GROUP_NOT_DRAWN. */
export function useCancelDraw(id: string) {
  const store = useStoreDetail();
  return useMutation({
    mutationFn: () => api<GroupDetail>(`/api/groups/${id}/draw/cancel`, { method: "POST" }),
    onSuccess: store,
  });
}

/** R22: the caller's receiver; also marks the gift as opened (idempotent), so the group
 * detail (has_opened, opened_count) is refreshed afterwards. 409 GROUP_NOT_DRAWN. */
export function useReveal(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<Reveal>(`/api/groups/${id}/reveal`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKey(id) }),
  });
}

/** localStorage key remembering that the "draw was cancelled" banner of this cancellation
 * was dismissed (D14): a later cancellation has another timestamp, so it shows again. */
export function cancelBannerKey(groupId: string, cancelledAt: string) {
  return `santa:draw-cancelled:${groupId}:${cancelledAt}`;
}
