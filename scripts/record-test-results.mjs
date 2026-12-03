// Soma os relatórios JUnit (Node, navegador e API Java) e, com WRITE_TEST_RECORD=1, grava o
// contador e a tabela no README.md e uma linha em TESTES.md. Sem a variável só imprime o resumo.
import { appendFileSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("..", import.meta.url));
const reportsDir = process.env.TEST_REPORTS_DIR ? resolve(process.env.TEST_REPORTS_DIR) : repo;

const groups = [
  { key: "node", label: "Node (test/*.test.mjs)", match: (p) => p.endsWith("TEST-node.xml") },
  { key: "browser", label: "Navegador (tests/widget.test.html no Chrome)", match: (p) => p.endsWith("TEST-browser.xml") },
  { key: "api", label: "API Java (api/)", match: (p) => /(?:surefire-reports|test-reports-api)\/TEST-[^/]*\.xml$/.test(p) },
];

function walk(dir, found) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    if (name === "node_modules" || name === ".git") continue;
    const path = join(dir, name);
    const info = statSync(path);
    if (info.isDirectory()) walk(path, found);
    else if (name.startsWith("TEST-") && name.endsWith(".xml")) found.push(path);
  }
}

const unescape = (s) =>
  s.replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

// Conta <testcase> e os filhos <failure>, <error> e <skipped> de cada um.
export function tally(xml) {
  const result = { tests: 0, failures: 0, errors: 0, skipped: 0, broken: [] };
  // Os atributos podem ter ">" sem escape dentro das aspas (o JUnit do Node faz isso com "<script>").
  for (const m of xml.matchAll(/<testcase\b((?:[^>"]|"[^"]*")*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g)) {
    const body = m[2] ?? "";
    result.tests += 1;
    const name = unescape(m[1].match(/\bname="([^"]*)"/)?.[1] ?? "");
    if (/<failure\b/.test(body)) {
      result.failures += 1;
      result.broken.push(name);
    } else if (/<error\b/.test(body)) {
      result.errors += 1;
      result.broken.push(name);
    } else if (/<skipped\b/.test(body)) {
      result.skipped += 1;
    }
  }
  return result;
}

const files = [];
walk(reportsDir, files);
const rows = groups.map((group) => {
  const total = { ...group, tests: 0, failures: 0, errors: 0, skipped: 0, broken: [], reports: 0 };
  for (const path of files.filter((p) => group.match(relative(reportsDir, p).replaceAll("\\", "/")))) {
    const t = tally(readFileSync(path, "utf8"));
    total.reports += 1;
    for (const k of ["tests", "failures", "errors", "skipped"]) total[k] += t[k];
    total.broken.push(...t.broken.map((n) => `${group.label}: ${n}`));
  }
  return total;
});

const sum = (k) => rows.reduce((acc, r) => acc + r[k], 0);
const tests = sum("tests");
const failures = sum("failures");
const errors = sum("errors");
const skipped = sum("skipped");
const missing = rows.filter((r) => r.reports === 0).map((r) => r.label);
const passed = missing.length === 0 && failures === 0 && errors === 0 && tests > 0;
const broken = rows.flatMap((r) => r.broken);

const when = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Recife",
  day: "numeric",
  month: "numeric",
  year: "numeric",
}).format(new Date());
const [day, month, year] = when.split("/");
const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const date = `${Number(day)} de ${meses[Number(month) - 1]} de ${year}`;
const run = process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
  : "execução local";
const sha = process.env.GITHUB_SHA ?? "sem commit";

const badgeText = passed ? `${tests}%20passando` : missing.length ? "sem%20relat%C3%B3rio" : `${failures + errors}%20de%20${tests}%20com%20falha`;
const badge = `[![Testes](https://img.shields.io/badge/testes-${badgeText}-${passed ? "1E6B5E" : "B42318"})](TESTES.md)`;
const table = [
  `Última execução em ${date}. Registro: ${run}. Commit: \`${sha}\`.`,
  "",
  "| Grupo | Executados | Falhas | Erros | Ignorados |",
  "|---|---:|---:|---:|---:|",
  ...rows.map((r) =>
    r.reports === 0 ? `| ${r.label} | sem relatório | | | |` : `| ${r.label} | ${r.tests} | ${r.failures} | ${r.errors} | ${r.skipped} |`,
  ),
  `| **Total** | **${tests}** | **${failures}** | **${errors}** | **${skipped}** |`,
  "",
  "O workflow [Testes](https://github.com/thaynabds/accessability-widget/actions/workflows/test.yml) roda os três grupos a cada push e pull request. Na `main`, ele grava esta tabela e uma linha em [TESTES.md](TESTES.md), com ou sem falha. Quando algo falha, o nome do teste fica em TESTES.md.",
].join("\n");

function between(text, start, end, body) {
  const a = text.indexOf(start);
  const b = text.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error(`marcador ausente: ${start}`);
  return text.slice(0, a + start.length) + "\n" + body.trim() + "\n" + text.slice(b);
}

if (process.env.WRITE_TEST_RECORD === "1") {
  const readmePath = join(repo, "README.md");
  let readme = readFileSync(readmePath, "utf8");
  readme = between(readme, "<!-- test-badge:start -->", "<!-- test-badge:end -->", badge);
  readme = between(readme, "<!-- test-results:start -->", "<!-- test-results:end -->", table);
  writeFileSync(readmePath, readme);

  const logPath = join(repo, "TESTES.md");
  const log = readFileSync(logPath, "utf8");
  const marker = "<!-- rows:end -->";
  if (!log.includes(marker)) throw new Error("TESTES.md sem marcador de linhas");
  const cell = (key) => (rows.find((r) => r.key === key).reports ? String(rows.find((r) => r.key === key).tests) : "sem relatório");
  const row = `| ${date} | ${run} | \`${sha}\` | ${cell("node")} | ${cell("browser")} | ${cell("api")} | ${tests} | ${failures} | ${errors} | ${skipped} |`;
  let next = log;
  if (run === "execução local" || !log.includes(run)) next = next.replace(marker, row + "\n" + marker);
  if (broken.length > 0) {
    next += ["", `Execução ${run}, commit \`${sha}\`:`, ...broken.map((b) => `- \`${b.replaceAll("`", "'")}\``), ""].join("\n");
  }
  writeFileSync(logPath, next);
}

const summary = `Testes: ${tests} (falhas ${failures}, erros ${errors}, ignorados ${skipped})${missing.length ? `; sem relatório: ${missing.join(", ")}` : ""}`;
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${summary}\n\n${table}\n${broken.map((b) => `- ${b}`).join("\n")}\n`);
}
console.log(`recorded ${summary}`);
// Grava o registro mesmo com falha; os jobs de teste é que reprovam a execução.
if (!passed && process.env.WRITE_TEST_RECORD !== "1") process.exitCode = 1;
