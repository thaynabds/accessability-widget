// O registro de testes soma os relatórios JUnit dos três grupos e reprova quando há falha ou falta relatório.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/record-test-results.mjs', import.meta.url));

function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), 'widget-record-'));
  for (const [name, xml] of Object.entries(files)) {
    mkdirSync(join(dir, name, '..'), { recursive: true });
    writeFileSync(join(dir, name), xml);
  }
  return dir;
}

function record(dir) {
  const env = { ...process.env, TEST_REPORTS_DIR: dir, WRITE_TEST_RECORD: '0' };
  delete env.GITHUB_STEP_SUMMARY;
  return spawnSync(process.execPath, [script], { cwd: '/', env, encoding: 'utf8' });
}

const node = '<testsuites><testcase name="a"/><testcase name="b"><skipped/></testcase><testcase name="pela tag &lt;script> monta"/></testsuites>';
const browser = '<testsuite><testcase name="c"/></testsuite>';
const api = '<testsuite><testcase name="d"/><testcase name="e"/></testsuite>';

test('soma Node, navegador e API e aprova quando tudo passa', () => {
  const dir = fixture({
    'test-reports-widget/TEST-node.xml': node,
    'test-reports-widget/TEST-browser.xml': browser,
    // Formato do artefato no GitHub: a pasta surefire-reports some.
    'test-reports-api/TEST-x.xml': api,
  });
  const run = record(dir);
  rmSync(dir, { recursive: true, force: true });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /Testes: 6 \(falhas 0, erros 0, ignorados 1\)/);
});

test('uma falha plantada reprova e é contada', () => {
  const dir = fixture({
    'test-reports-widget/TEST-node.xml': node.replace('<testcase name="a"/>', '<testcase name="a"><failure message="x"/></testcase>'),
    'test-reports-widget/TEST-browser.xml': browser,
    'test-reports-api/surefire-reports/TEST-x.xml': api,
  });
  const run = record(dir);
  rmSync(dir, { recursive: true, force: true });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /falhas 1/);
});

test('relatórios locais do Maven também contam', () => {
  const dir = fixture({
    'test-results/TEST-node.xml': node,
    'test-results/TEST-browser.xml': browser,
    'api/target/surefire-reports/TEST-x.xml': api,
  });
  const run = record(dir);
  rmSync(dir, { recursive: true, force: true });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /Testes: 6 /);
});

test('sem o relatório de um grupo não aprova', () => {
  const dir = fixture({ 'test-reports-widget/TEST-node.xml': node, 'test-reports-widget/TEST-browser.xml': browser });
  const run = record(dir);
  rmSync(dir, { recursive: true, force: true });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /sem relatório: API Java/);
});
