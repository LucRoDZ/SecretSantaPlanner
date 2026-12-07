"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ToastProvider } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { authUrl } from "@/lib/next-param";

declare module "@tanstack/react-query" {
  interface Register {
    queryMeta: { authRequired?: boolean };
    mutationMeta: { authRequired?: boolean };
  }
}

/** A 401 in the middle of using the app means the session is gone: back to login. */
export function handleSessionLoss(error: unknown, meta: { authRequired?: boolean } | undefined) {
  if (!(error instanceof ApiError) || error.status !== 401) return;
  if (meta?.authRequired === false) return;
  const here = window.location.pathname + window.location.search;
  window.location.assign(authUrl("/login", here, true));
}

export function makeQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: (error, query) => handleSessionLoss(error, query.meta) }),
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => handleSessionLoss(error, mutation.meta),
    }),
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: true } },
  });
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(makeQueryClient);
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}
