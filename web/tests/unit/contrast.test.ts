import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.resolve(__dirname, "../../src/styles/tokens.css"), "utf8");

type Tokens = Record<string, string>;

/** Colour declarations of the first block that starts with `selector` inside `scope`. */
function block(scope: string, selector: string): Tokens {
  const start = scope.indexOf(`${selector} {`);
  if (start < 0) return {};
  const body = scope.slice(start + selector.length + 2, scope.indexOf("}", start));
  const out: Tokens = {};
  for (const m of body.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) out[m[1]] = m[2];
  return out;
}

const darkScope = css.slice(css.indexOf("@media (prefers-color-scheme: dark)"));
const lightRoot = block(css, "@theme");
const darkRoot = { ...lightRoot, ...block(darkScope, ":root") };

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const THEMES = ["red", "pine", "graphite"] as const;

type Pair = { name: string; fg: string; bg: string; min: number };

function pairs(base: Tokens, themed: (t: string) => Tokens): Pair[] {
  const list: Pair[] = [
    { name: "text on bg", fg: base.text, bg: base.bg, min: 4.5 },
    { name: "text on surface", fg: base.text, bg: base.surface, min: 4.5 },
    { name: "text on surface-2", fg: base.text, bg: base["surface-2"], min: 4.5 },
    { name: "secondary text on bg", fg: base["text-2"], bg: base.bg, min: 4.5 },
    { name: "secondary text on surface", fg: base["text-2"], bg: base.surface, min: 4.5 },
    { name: "secondary text on surface-2", fg: base["text-2"], bg: base["surface-2"], min: 4.5 },
    { name: "danger on bg", fg: base.danger, bg: base.bg, min: 4.5 },
    { name: "danger on surface", fg: base.danger, bg: base.surface, min: 4.5 },
  ];
  for (const t of THEMES) {
    const th = themed(t);
    list.push(
      { name: `${t}: on-accent text on accent`, fg: base["on-accent"], bg: th.accent, min: 4.5 },
      { name: `${t}: accent text on bg`, fg: th.accent, bg: base.bg, min: 4.5 },
      { name: `${t}: accent text on surface`, fg: th.accent, bg: base.surface, min: 4.5 },
      { name: `${t}: text on accent-soft`, fg: base.text, bg: th["accent-soft"], min: 4.5 },
    );
  }
  return list;
}

const lightThemed = (t: string) => ({ ...lightRoot, ...block(css, `[data-theme="${t}"]`) });
const darkThemed = (t: string) => ({ ...darkRoot, ...block(darkScope, `[data-theme="${t}"]`) });

describe("token contrast (WCAG 2.1 AA, 4.5 for every pair: all are text)", () => {
  for (const [scheme, base, themed] of [
    ["light", lightRoot, lightThemed],
    ["dark", darkRoot, darkThemed],
  ] as const) {
    describe(scheme, () => {
      for (const p of pairs(base, themed)) {
        it(`${p.name} >= ${p.min}`, () => {
          expect(ratio(p.fg, p.bg)).toBeGreaterThanOrEqual(p.min);
        });
      }
    });
  }
});
