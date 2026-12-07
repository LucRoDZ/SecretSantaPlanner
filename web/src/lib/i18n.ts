import en from "@/messages/en.json";

type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`;
}[keyof T & string];

export type MessageKey = Paths<typeof en>;

/**
 * Returns the English text for a key. `{name}` placeholders are replaced by `vars.name`;
 * a placeholder without a value is left as is so the gap is visible in tests.
 */
export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  let node: unknown = en;
  for (const part of key.split(".")) {
    node = (node as Record<string, unknown>)[part];
  }
  const text = node as string;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
