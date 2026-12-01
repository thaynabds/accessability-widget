// Regressão do bug no APK: quando o <html> do WebView é menor que a tela (clientHeight pequeno),
// o painel e o arrasto ficavam presos numa área minúscula. A referência tem de ser a janela.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadWidget } from './helpers.mjs';

test('painel ocupa a altura da janela mesmo quando o <html> é pequeno (WebView)', async () => {
  const win = await loadWidget();
  const doc = win.document;
  Object.defineProperty(doc.documentElement, 'clientHeight', { configurable: true, value: 120 });
  Object.defineProperty(doc.documentElement, 'clientWidth', { configurable: true, value: 300 });
  win.innerHeight = 800;
  win.innerWidth = 400;

  doc.getElementById('a11y-btn').click();

  const panel = doc.getElementById('a11y-panel');
  assert.ok(panel.classList.contains('open'), 'o painel abre ao tocar no botão');
  // Botão sem caixa no jsdom: abaixo = 800 - 0 - 12 (GAP) - 8 (M) = 780.
  assert.equal(panel.style.maxHeight, '780px');
});

test('a janela visível vence quando o <html> é maior que ela (sem regressão no desktop)', async () => {
  const win = await loadWidget();
  const doc = win.document;
  win.innerHeight = 700;
  win.innerWidth = 1000;
  doc.getElementById('a11y-btn').click();
  const panel = doc.getElementById('a11y-panel');
  assert.equal(panel.style.maxHeight, '680px');
});
