import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { handleSessionLoss } from "@/components/layout/Providers";
import { ApiError } from "@/lib/api";
import { useMe } from "@/lib/session";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("useMe", () => {
  it("returns the user", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ id: "1", pseudo: "camille", avatar_url: null })),
    );
    const { result } = renderHook(() => useMe(), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual(expect.objectContaining({ pseudo: "camille" })));
  });

  it("returns null when nobody is logged in", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ error: { code: "NOT_AUTHENTICATED", message: "x" } }), {
        status: 401,
      }),
    );
    const { result } = renderHook(() => useMe(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeNull();
  });
});

describe("handleSessionLoss", () => {
  const assign = vi.fn();
  vi.stubGlobal("location", { ...window.location, pathname: "/groups/42", search: "", assign });

  it("sends a 401 back to login with next and expired", () => {
    handleSessionLoss(new ApiError(401, "NOT_AUTHENTICATED", "x"), undefined);
    expect(assign).toHaveBeenCalledWith("/login?next=%2Fgroups%2F42&expired=1");
  });

  it("ignores 401s that are expected answers and other errors", () => {
    assign.mockClear();
    handleSessionLoss(new ApiError(401, "BAD_CREDENTIALS", "x"), { authRequired: false });
    handleSessionLoss(new ApiError(500, "INTERNAL_ERROR", "x"), undefined);
    expect(assign).not.toHaveBeenCalled();
  });
});
