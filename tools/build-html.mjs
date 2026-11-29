// Builds the whole app into ONE file, Bitlynn.html, that opens with a double click (no server, no internet).
//   npm run html
// 1) `next build` as a static export into its own .next-html folder (a running dev server is not touched);
// 2) every script, stylesheet and font of its index.html is written into the page itself.
import { execSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// with output: "export", Next writes the static site into distDir (see next.config.mjs)
const out = join(root, ".next-html");
const target = join(root, "Bitlynn.html");

console.log("1/2 Збираю застосунок (next build)…");
rmSync(out, { recursive: true, force: true });
execSync("npx next build", { cwd: root, stdio: "inherit", env: { ...process.env, BITLYNN_HTML: "1", NEXT_TELEMETRY_DISABLED: "1" } });

console.log("2/2 Пакую все в один файл…");
const file = (url) => {
  const p = join(out, decodeURIComponent(url.split(/[?#]/)[0]));
  if (!existsSync(p)) throw new Error(`немає файлу ${url}`);
  return p;
};
const MIME = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", svg: "image/svg+xml", png: "image/png", ico: "image/x-icon" };
const dataUrl = (url) => {
  const ext = url.split(/[?#]/)[0].split(".").pop().toLowerCase();
  return `data:${MIME[ext] ?? "application/octet-stream"};base64,${readFileSync(file(url)).toString("base64")}`;
};
// a closing tag inside inlined code would end the element early
const safe = (code, tag) => code.replace(new RegExp(`</${tag}`, "gi"), `<\\/${tag}`);

let html = readFileSync(join(out, "index.html"), "utf8");

// stylesheets → <style>, with their fonts and images as data URLs
html = html.replace(/<link[^>]*rel="stylesheet"[^>]*>/g, (tag) => {
  const href = tag.match(/href="([^"]+)"/)[1];
  const css = readFileSync(file(href), "utf8").replace(/url\((['"]?)(\/[^)'"]+)\1\)/g, (_, q, u) => `url(${dataUrl(u)})`);
  return `<style>${safe(css, "style")}</style>`;
});

// external scripts → inline, in the same order (each chunk registers itself, so nothing is fetched later)
html = html.replace(/<script([^>]*)\ssrc="([^"]+)"([^>]*)><\/script>/g, (_, a, src, b) => {
  const attrs = `${a}${b}`.replace(/\s(async|defer|crossorigin|nomodule)(="[^"]*")?/g, (m, name) => (name === "nomodule" ? m : ""));
  return `<script${attrs}>${safe(readFileSync(file(src), "utf8"), "script")}</script>`;
});

// preloads point at files that are now inside
html = html.replace(/<link[^>]*rel="(preload|modulepreload|prefetch)"[^>]*>/g, "");

// React re-adds the stylesheet and the icons from the page data (also inside script strings):
// the styles are already in <style>, so the stylesheet becomes an empty one; icons become data URLs
html = html.replace(/\/_next\/static\/css\/[\w.-]+\.css/g, "data:text/css,");
html = html.replace(/\/(icon\.svg|favicon\.ico)(\?[\w-]+)?/g, (m, name) => (existsSync(join(out, name)) ? dataUrl(name) : m));

// nothing may still point at a file next to the page
const left = html.match(/(?:src|href)="\/[^"]+"|\/_next\/static\/(?:css|media)\/[^"\\]+/g);
if (left) throw new Error(`лишились зовнішні посилання: ${left.slice(0, 3).join(", ")}`);

writeFileSync(target, html);
console.log(`Готово: Bitlynn.html (${(statSync(target).size / 1024 / 1024).toFixed(1)} МБ). Відкрий його подвійним кліком.`);
