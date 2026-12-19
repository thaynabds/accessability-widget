// A fonte OpenDyslexic vem embutida no widget: nada é buscado em CDN de terceiros.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { WIDGET_SRC, loadWidget } from './helpers.mjs';

const PREFIXO = 'data:font/woff;base64,';
const SHA256_WOFF = '2282dbd646a0e093b6315a3692cb2ab6c9bca68d46c01f7c6fba2f1ae924a953'; // OpenDyslexic-Regular.woff do pacote open-dyslexic@1.0.3

function fonteEmbutida() {
  const m = WIDGET_SRC.match(/const DYSLEXIC_FONT_SRC = '([^']+)';/);
  assert.ok(m, 'constante DYSLEXIC_FONT_SRC não encontrada');
  return m[1];
}

test('a fonte é um data: URI, sem URL externa de CDN', () => {
  const src = fonteEmbutida();
  assert.ok(src.startsWith(PREFIXO), 'deve começar com data:font/woff;base64,');
  assert.doesNotMatch(WIDGET_SRC, /cdn\.jsdelivr\.net\/npm\/open-dyslexic/, 'não pode buscar a fonte no jsdelivr');
});

test('o conteúdo embutido é exatamente a fonte verificada (sha256)', () => {
  const bytes = Buffer.from(fonteEmbutida().slice(PREFIXO.length), 'base64');
  assert.equal(bytes.subarray(0, 4).toString('ascii'), 'wOFF', 'assinatura WOFF');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), SHA256_WOFF);
});

test('o @font-face em tempo de execução usa só o data: URI', async () => {
  const win = await loadWidget();
  const css = win.document.getElementById('a11y-widget-styles')?.textContent ?? '';
  assert.match(css, /@font-face[\s\S]*?src: url\('data:font\/woff;base64,/);
  assert.doesNotMatch(css, /https?:\/\/[^'"\s)]*(jsdelivr|open-dyslexic)/);
});
