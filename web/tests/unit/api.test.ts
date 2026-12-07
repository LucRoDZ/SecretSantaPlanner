import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "@/lib/api";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

afterEach(() => fetchMock.mockReset());

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("api", () => {
  it("sends the CSRF header, credentials and a JSON body", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }));
    const result = await api<{ ok: boolean }>("/api/x", { method: "POST", json: { a: 1 } });
    expect(result).toEqual({ ok: true });
    const [path, init] = fetchMock.mock.calls[0];
    expect(path).toBe("/api/x");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("same-origin");
    expect(init.headers["X-Requested-With"]).toBe("fetch");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(init.body).toBe(JSON.stringify({ a: 1 }));
  });

  it("parses an API error into an ApiError with fields", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Check the highlighted fields.",
            fields: [{ field: "email", message: "Enter a valid email." }],
          },
        },
        422,
      ),
    );
    const error = await api<never>("/api/x").catch((e: unknown) => e as ApiError);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.message).toBe("Check the highlighted fields.");
    expect(error.fields).toEqual([{ field: "email", message: "Enter a valid email." }]);
  });

  it("turns a network failure into NETWORK_ERROR with status 0", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    const error = await api<never>("/api/x").catch((e: unknown) => e as ApiError);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
    expect(error.code).toBe("NETWORK_ERROR");
    expect(error.message).toBe("You seem to be offline. Check your connection and try again.");
  });

  it("returns undefined for a success without a body, whatever the status", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
    await expect(api("/api/x", { method: "POST" })).resolves.toBeUndefined();
  });

  it("turns an unreadable success body into an ApiError", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 200 }));
    await expect(api("/api/x")).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });
});
