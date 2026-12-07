// Renders the PWA icons once with Chromium. Run: node scripts/generate-icons.mjs
import { chromium } from "@playwright/test";

const tag = (scale) => `
<g transform="translate(256 256) scale(${scale}) translate(-12 -12)">
  <path d="M8 3h8l3 3v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6z" fill="none" stroke="#ffffff" stroke-width="1.75" stroke-linejoin="round"/>
  <circle cx="12" cy="7" r="1.25" fill="none" stroke="#ffffff" stroke-width="1.5"/>
  <path d="M12 7c-2-3-5-3-7-5" fill="none" stroke="#ffffff" stroke-opacity="0.75" stroke-width="1.75" stroke-linecap="round"/>
</g>`;

// Rounded square for "any"; full bleed with a smaller mark for "maskable" (safe zone).
const svg = (rx, scale) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="${rx}" fill="#c8102e"/>${tag(scale)}</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
async function render(markup, out, px) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{width:${px}px;height:${px}px;display:block}</style>${markup}`,
  );
  await page.screenshot({ path: `public/${out}`, omitBackground: true });
}
await render(svg(112, 14), "icon-192.png", 192);
await render(svg(112, 14), "icon-512.png", 512);
await render(svg(0, 10.5), "icon-maskable-512.png", 512);
await render(svg(0, 10.5), "apple-touch-icon.png", 180);
await browser.close();
