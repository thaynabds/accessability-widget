// Roda tests/widget.test.html no Chrome headless, com tela de celular e toque, e grava
// test-results/TEST-browser.xml no formato JUnit. Sai com erro se algum caso falhar ou se a
// página não chegar ao resumo (WIDGET_TESTS_OK / WIDGET_TESTS_FAILED).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const page = process.argv[2] ? join(process.cwd(), process.argv[2]) : join(root, "tests/widget.test.html");
const out = join(root, "test-results/TEST-browser.xml");

const chrome = [process.env.CHROME_BIN, "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]
  .filter(Boolean)
  .find((bin) => spawnSync(bin, ["--version"], { encoding: "utf8" }).status === 0);
if (!chrome) {
  console.error("Chrome não encontrado. Defina CHROME_BIN.");
  process.exit(1);
}
if (!existsSync(page)) {
  console.error("página de teste ausente:", page);
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), "widget-browser-"));
const started = Date.now();
const run = spawnSync(
  chrome,
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--touch-events=enabled",
    "--window-size=390,844",
    `--user-data-dir=${profile}`,
    "--virtual-time-budget=20000",
    "--dump-dom",
    pathToFileURL(page).href,
  ],
  { encoding: "utf8", timeout: 120000, maxBuffer: 16 * 1024 * 1024 },
);
rmSync(profile, { recursive: true, force: true, maxRetries: 2 });
const seconds = ((Date.now() - started) / 1000).toFixed(3);

// Só o bloco <pre id="out"> tem os resultados; o código da página também contém "PASS ".
const block = (run.stdout || "").match(/<pre id="out">([\s\S]*?)<\/pre>/)?.[1] ?? "";
const decode = (s) => s.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const cases = [...block.matchAll(/<div class="(pass|fail)">(?:PASS|FAIL) ([\s\S]*?)<\/div>/g)].map((m) => ({
  name: decode(m[2]),
  pass: m[1] === "pass",
}));
const summary = block.match(/id="summary">(WIDGET_TESTS_(?:OK|FAILED)[^<]*)</)?.[1] ?? null;

const esc = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const failures = cases.filter((c) => !c.pass).length + (summary ? 0 : 1);
const lines = [
  '<?xml version="1.0" encoding="utf-8"?>',
  `<testsuite name="navegador (tests/widget.test.html)" tests="${cases.length + (summary ? 0 : 1)}" failures="${failures}" errors="0" skipped="0" time="${seconds}">`,
  ...cases.map((c) =>
    c.pass
      ? `  <testcase classname="navegador" name="${esc(c.name)}"/>`
      : `  <testcase classname="navegador" name="${esc(c.name)}"><failure message="falhou no Chrome headless"/></testcase>`,
  ),
];
if (!summary) {
  lines.push(`  <testcase classname="navegador" name="a página chega ao resumo"><failure message="sem resumo; status=${run.status}"/></testcase>`);
}
lines.push("</testsuite>", "");
mkdirSync(join(root, "test-results"), { recursive: true });
writeFileSync(out, lines.join("\n"));

for (const c of cases) console.log(`${c.pass ? "ok" : "FALHOU"} - ${c.name}`);
console.log(summary ?? "sem resumo da página");
if (failures > 0 || cases.length === 0) process.exit(1);
console.log(`browser tests passed: ${cases.length}`);
