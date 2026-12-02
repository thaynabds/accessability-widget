// A versão do package.json precisa aparecer igual em todo lugar que o usuário vê ou copia.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const { version } = JSON.parse(read('package.json'));
const cdn = 'cdn.jsdelivr.net/gh/thaynabds/accessability-widget@';

// Devolve as versões que estão fora do lugar; lista vazia quando tudo bate.
export function versionDrift(files, expected) {
  const found = [];
  const check = (file, label, re) => {
    const all = [...files[file].matchAll(re)].map((m) => m[1]);
    if (all.length === 0) found.push(`${file}: ${label} ausente`);
    for (const v of all) if (v !== expected) found.push(`${file}: ${label} = ${v}`);
  };
  const url = new RegExp(cdn.replaceAll('.', '\\.') + '(\\d+\\.\\d+\\.\\d+)', 'g');
  check('src/accessability-widget.js', 'cabeçalho', /^ \* Versão: (\d+\.\d+\.\d+)$/gm);
  check('src/accessability-widget.js', 'URL', url);
  check('src/accessability-widget.js', 'console', /AccessAbility Widget v(\d+\.\d+\.\d+)\]/g);
  check('src/accessability-widget.js', 'version', /version:\s*'(\d+\.\d+\.\d+)'/g);
  check('index.cjs', 'version', /exports\.version = '(\d+\.\d+\.\d+)'/g);
  check('README.md', 'URL', url);
  check('demo/index.html', 'URL', url);
  check('demo/index.html', 'softwareVersion', /"softwareVersion": "(\d+\.\d+\.\d+)"/g);
  return found;
}

const files = Object.fromEntries(
  ['src/accessability-widget.js', 'index.cjs', 'README.md', 'demo/index.html'].map((f) => [f, read(f)])
);

test('a versão do package.json é a mesma no script, no CJS, no README e na demo', () => {
  assert.deepEqual(versionDrift(files, version), []);
});

test('uma cópia com o cabeçalho antigo é recusada', () => {
  const src = files['src/accessability-widget.js'].replace(` * Versão: ${version}`, ' * Versão: 0.0.1');
  const drift = versionDrift({ ...files, 'src/accessability-widget.js': src }, version);
  assert.deepEqual(drift, ['src/accessability-widget.js: cabeçalho = 0.0.1']);
});
