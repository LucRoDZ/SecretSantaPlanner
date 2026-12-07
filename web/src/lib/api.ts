import { t } from "@/lib/i18n";

export type ApiFieldError = { field: string; message: string };

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: ApiFieldError[];

  constructor(status: number, code: string, message: string, fields?: ApiFieldError[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export type ApiOptions = {
  method?: string;
  json?: unknown;
  formData?: FormData;
  signal?: AbortSignal;
};

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", json, formData, signal } = options;
  const headers: Record<string, string> = {
    "X-Requested-With": "fetch",
    Accept: "application/json",
  };
  let body: BodyInit | undefined;
  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  } else if (formData) {
    body = formData;
  }

  let response: Response;
  try {
    response = await fetch(path, { method, headers, body, signal, credentials: "same-origin" });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "NETWORK_ERROR", t("errors.network"));
  }

  if (!response.ok) {
    let code = "UNKNOWN_ERROR";
    let message = t("errors.generic");
    let fields: ApiFieldError[] | undefined;
    try {
      const data = await response.json();
      if (data?.error) {
        code = data.error.code ?? code;
        message = data.error.message ?? message;
        fields = data.error.fields;
      }
    } catch {
      // Body is not the standard error envelope; keep the generic error.
    }
    throw new ApiError(response.status, code, message, fields);
  }

  // 204, or any success without a body (e.g. 200/201 with nothing to say).
  const raw = await response.text();
  if (!raw) return undefined as T;
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new ApiError(response.status, "INVALID_RESPONSE", t("errors.generic"));
  }
}
