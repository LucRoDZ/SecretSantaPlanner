import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { RegisterForm } from "./RegisterForm";

const replace = vi.fn();
let nextParam: string | null = null;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => ({ get: (k: string) => (k === "next" ? nextParam : null) }),
}));
vi.mock("@zxcvbn-ts/core", () => ({
  ZxcvbnFactory: class {
    check() {
      return { score: 3 };
    }
  },
}));
vi.mock("@zxcvbn-ts/language-common", () => ({ adjacencyGraphs: {}, dictionary: {} }));
vi.mock("@zxcvbn-ts/language-en", () => ({ translations: {}, dictionary: {} }));
vi.mock("./PhotoCropSheet", () => ({
  PhotoCropSheet: ({
    imageSrc,
    onConfirm,
  }: {
    imageSrc: string | null;
    onConfirm: (b: Blob) => void;
  }) =>
    imageSrc ? (
      <button type="button" onClick={() => onConfirm(new Blob(["x"], { type: "image/jpeg" }))}>
        mock-crop
      </button>
    ) : null,
}));

const user = { id: 1, pseudo: "alice", avatar_url: null };

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status });
}

let registerResponse: () => Response;
const fetchMock = vi.fn(async (path: string, ...rest: [RequestInit?]) => {
  void rest;
  if (path === "/api/auth/me") return json(401, { error: { code: "UNAUTHENTICATED", message: "no" } });
  return registerResponse();
});

function renderForm() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <RegisterForm />
    </QueryClientProvider>,
  );
}

async function fill(u: ReturnType<typeof userEvent.setup>, pseudo = "alice", pw = "correct horse battery") {
  await u.type(screen.getByLabelText(t("auth.pseudoLabel")), pseudo);
  await u.type(screen.getByLabelText(t("auth.passwordLabel")), pw);
  await u.type(screen.getByLabelText(t("auth.passwordConfirmLabel")), pw);
}

function registerCalls() {
  return fetchMock.mock.calls.filter(([p]) => p === "/api/auth/register");
}

describe("RegisterForm", () => {
  beforeEach(() => {
    nextParam = null;
    replace.mockClear();
    fetchMock.mockClear();
    registerResponse = () => json(201, user);
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:x", revokeObjectURL: () => {} }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("validates pseudo, length and confirmation", async () => {
    const u = userEvent.setup();
    renderForm();
    await u.type(screen.getByLabelText(t("auth.pseudoLabel")), "a!");
    await u.type(screen.getByLabelText(t("auth.passwordLabel")), "short");
    await u.type(screen.getByLabelText(t("auth.passwordConfirmLabel")), "other");
    await u.click(screen.getByRole("button", { name: t("register.submit") }));
    expect(await screen.findByText(t("auth.pseudoInvalid"))).toBeInTheDocument();
    expect(screen.getByText(t("auth.passwordTooShort"))).toBeInTheDocument();
    expect(screen.getByText(t("auth.passwordMismatch"))).toBeInTheDocument();
    expect(registerCalls()).toHaveLength(0);
  });

  it("shows the strength label while typing", async () => {
    const u = userEvent.setup();
    renderForm();
    await u.type(screen.getByLabelText(t("auth.passwordLabel")), "correct horse battery");
    expect(await screen.findByText(t("password.strength3"))).toBeInTheDocument();
  });

  it("shows PSEUDO_TAKEN under the username", async () => {
    registerResponse = () =>
      json(409, { error: { code: "PSEUDO_TAKEN", message: "That username is taken." } });
    const u = userEvent.setup();
    renderForm();
    await fill(u);
    await u.click(screen.getByRole("button", { name: t("register.submit") }));
    const message = await screen.findByText("That username is taken.");
    expect(screen.getByLabelText(t("auth.pseudoLabel"))).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining(message.closest("p")!.id),
    );
  });

  it("sends once on double click and redirects to next", async () => {
    nextParam = "/groups/3";
    const u = userEvent.setup();
    renderForm();
    await fill(u);
    await u.dblClick(screen.getByRole("button", { name: t("register.submit") }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/groups/3"));
    expect(registerCalls()).toHaveLength(1);
  });

  it("sends the cropped photo as avatar", async () => {
    const u = userEvent.setup();
    const { container } = renderForm();
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await u.upload(input, new File(["img"], "me.png", { type: "image/png" }));
    await u.click(await screen.findByText("mock-crop"));
    await fill(u);
    await u.click(screen.getByRole("button", { name: t("register.submit") }));
    await waitFor(() => expect(registerCalls()).toHaveLength(1));
    const init = registerCalls()[0][1];
    const body = init?.body as FormData;
    expect(body.get("pseudo")).toBe("alice");
    expect(body.get("avatar")).toBeInstanceOf(Blob);
  });

  it("rejects a file over 5 MB", async () => {
    const u = userEvent.setup();
    const { container } = renderForm();
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.png", { type: "image/png" });
    await u.upload(input, big);
    expect(await screen.findByText(t("register.photoInvalid"))).toBeInTheDocument();
  });
});
