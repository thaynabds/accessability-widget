/*!
 * AccessAbility Widget — Widget de Acessibilidade Universal
 * Autor: Thayná Batista da Silva — github.com/thaynabds
 * Versão: 2.3.4
 * Licença: MIT
 *
 * Embed (uma linha):
 * <script src="https://cdn.jsdelivr.net/gh/thaynabds/accessability-widget@2.3.4/src/accessability-widget.js"></script>
 *
 * Conformidade: WCAG 2.2 / LBI (Lei Brasileira de Inclusão 13.146/2015)
 */
(function () {
  'use strict';

  // Importado no servidor (SSR do Next.js, testes em Node): não há DOM, não faz nada.
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  // Carregado duas vezes (ex.: CDN + npm): mantém a primeira instância.
  if (window.A11yWidget && window.A11yWidget.__core) return;

  // ─── Constantes ────────────────────────────────────────────────────────────
  const STORAGE_KEY  = 'a11y-widget-v2';
  const WIDGET_ID    = 'a11y-widget-root';
  const STYLE_ID     = 'a11y-widget-styles';
  const GUIDE_ID     = 'a11y-reading-guide';
  // Fonte OpenDyslexic (Regular, woff) embutida: não há requisição a terceiros.
  // Copyright (c) 2003 by Bitstream, Inc. Bitstream Vera licence (ver licença do pacote open-dyslexic@1.0.3).
  // Licença permite distribuição; a fonte não foi modificada.
  const DYSLEXIC_FONT_SRC = 'data:font/woff;base64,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';

  const defaults = {
    /* Visual */
    darkMode:         false,
    invertColors:     false,
    highContrast:     false,
    saturationBoost:  false,
    theme:            'default', // default, light, dark ou família com sufixo _light (ver THEMES)
    colorBlind:       'none',    // none | smart_invert | protanopia | deuteranopia | tritanopia | monochromia
    /* Tipografia */
    fontSize:         0,         // -2 a +4 (passos de 10%)
    dyslexicFont:     false,
    lineHeight:       false,
    textSpacing:      false,
    leftAlign:        false,
    readableWidth:    false,
    textMagnifier:    false,
    /* Conteúdo */
    highlightLinks:   false,
    highlightHeadings:false,
    hideImages:       false,
    showAltText:      false,
    /* Motor / movimento */
    pauseAnimations:  false,
    pauseVideos:      false,
    bigCursor:        false,
    focusVisible:     false,
    largeTargets:     false,
    /* Leitura */
    readingGuide:     false,
    /* Áudio */
    tts:              false,     // lê texto selecionado ao pressionar o botão
    ttsRate:          1,         // 0.75 | 1 | 1.25 | 1.5
    muteMedia:        false,
    forceCaptions:    false,
  };

  const COLOR_BLIND_MODES = ['none', 'smart_invert', 'protanopia', 'deuteranopia', 'tritanopia', 'monochromia'];

  // Paletas do Congo Grey Parrot. accent e onAccent vêm dos temas do app Android.
  const THEMES = {
    light:         { bg: '#f4f7f5', surface: '#ffffff', text: '#1c2420', accent: '#1b6b45', onAccent: '#ffffff', border: '#d5e4dc' },
    dark:          { bg: '#121816', surface: '#1b2621', text: '#eef5f1', accent: '#8fd4b4', onAccent: '#052117', border: '#2a3b34' },
    high_contrast: { bg: '#000000', surface: '#000000', text: '#ffffff', accent: '#ffff00', onAccent: '#000000', border: '#ffff00' },
    kuro:          { bg: '#100e16', surface: '#1c1730', text: '#f4eefe', accent: '#b794f6', onAccent: '#1a1030', border: '#3a2d58' },
    pink_void:     { bg: '#160e12', surface: '#2a1520', text: '#fbeff4', accent: '#e56aa3', onAccent: '#2a1020', border: '#5a3048' },
    red_void:      { bg: '#160e0e', surface: '#2a1515', text: '#fbeeee', accent: '#e26464', onAccent: '#2a1010', border: '#5a3030' },
    yellow_void:   { bg: '#14120c', surface: '#262014', text: '#fbf6e8', accent: '#e6c200', onAccent: '#1a1404', border: '#5a4c28' },
    green_void:    { bg: '#0c140e', surface: '#142a1a', text: '#eefbf1', accent: '#5fd08a', onAccent: '#04210f', border: '#2c5a3a' },
    blue_void:     { bg: '#0c1016', surface: '#14202f', text: '#eef4fb', accent: '#6aa8e5', onAccent: '#0c1b2a', border: '#2f4a66' },
    high_contrast_light: { bg: '#ffffff', surface: '#ffffff', text: '#000000', accent: '#0000ff', onAccent: '#ffffff', border: '#0000ff' },
    kuro_light:          { bg: '#f5f1fd', surface: '#ffffff', text: '#1f1833', accent: '#5534a8', onAccent: '#ffffff', border: '#d9cdf0' },
    pink_void_light:     { bg: '#fdf1f6', surface: '#ffffff', text: '#2f1420', accent: '#9a2864', onAccent: '#ffffff', border: '#f0cfde' },
    red_void_light:      { bg: '#fdf1f1', surface: '#ffffff', text: '#2f1414', accent: '#8e2424', onAccent: '#ffffff', border: '#f0cfcf' },
    yellow_void_light:   { bg: '#fdf8e6', surface: '#ffffff', text: '#2b2408', accent: '#6b5600', onAccent: '#ffffff', border: '#ecdfae' },
    green_void_light:    { bg: '#effaf1', surface: '#ffffff', text: '#12291a', accent: '#1a6b35', onAccent: '#ffffff', border: '#c6e8d0' },
    blue_void_light:     { bg: '#eff5fd', surface: '#ffffff', text: '#12203a', accent: '#1f55a8', onAccent: '#ffffff', border: '#c8d9f2' },
  };
  const THEME_NAMES = ['default'].concat(Object.keys(THEMES));
  const TTS_RATES = [0.75, 1, 1.25, 1.5];

  // Perfis rápidos: ligam um conjunto de ajustes de uma vez.
  const PRESETS = {
    low_vision: { fontSize: 3, theme: 'high_contrast', bigCursor: true, focusVisible: true, showAltText: true, textMagnifier: true },
    dyslexia:   { dyslexicFont: true, lineHeight: true, textSpacing: true, leftAlign: true, readableWidth: true },
    attention:  { pauseAnimations: true, pauseVideos: true, muteMedia: true, readingGuide: true, highlightHeadings: true },
    motor:      { largeTargets: true, focusVisible: true, bigCursor: true, pauseAnimations: true },
    seizure:    { pauseAnimations: true, pauseVideos: true, muteMedia: true },
  };

  // Aceita só chaves conhecidas, com o tipo certo e dentro dos limites.
  // Protege contra localStorage adulterado e contra applyPrefs com dados
  // arbitrários (ex.: chave "__proto__", fontSize enorme, filtro inexistente).
  function sanitizePrefs(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(defaults).forEach(key => {
      if (!Object.prototype.hasOwnProperty.call(raw, key)) return;
      const v = raw[key];
      if (key === 'colorBlind') {
        if (COLOR_BLIND_MODES.indexOf(v) !== -1) out[key] = v;
      } else if (key === 'ttsRate') {
        if (TTS_RATES.indexOf(v) !== -1) out[key] = v;
      } else if (key === 'theme') {
        if (THEME_NAMES.indexOf(v) !== -1) out[key] = v;
      } else if (key === 'fontSize') {
        if (typeof v === 'number' && isFinite(v)) out[key] = clamp(Math.round(v), -2, 4);
      } else if (typeof v === 'boolean') {
        out[key] = v;
      }
    });
    return out;
  }

  let prefs = Object.assign({}, defaults, sanitizePrefs(loadPrefs()));
  let speechActive = false;
  let ttsSession = null;
  let lastSelection = '';
  let altLabels = new WeakMap();
  const captionsShown = new WeakSet();

  // ─── Persistência ──────────────────────────────────────────────────────────
  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
    catch (_) { return {}; }
  }
  function savePrefs() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); }
    catch (_) {}
    notifyChange();
  }

  // ─── Assinantes de mudança (usado pelo hook React) ─────────────────────────
  const subscribers = [];
  function notifyChange() {
    const snapshot = Object.assign({}, prefs);
    subscribers.slice().forEach(fn => { try { fn(snapshot); } catch (_) {} });
  }

  // ─── Listeners globais (removidos em destroy) ──────────────────────────────
  let globalListeners = [];
  let videoObserver = null;
  function on(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    globalListeners.push([target, type, fn, opts]);
  }

  // ─── CSS base ──────────────────────────────────────────────────────────────
  const BASE_CSS = `
    @font-face {
      font-family: 'OpenDyslexic';
      src: url('${DYSLEXIC_FONT_SRC}') format('woff');
      font-display: swap;
    }

    :root {
      --aw-primary:      #1A4A8A;
      --aw-primary-dark: #0f2d5c;
      --aw-bg:           #ffffff;
      --aw-text:         #1a1a2e;
      --aw-border:       #dde4f0;
      --aw-hover:        #e8f0fe;
      --aw-active:       #1A4A8A;
      --aw-active-text:  #ffffff;
      --aw-shadow:       rgba(0,0,0,.18);
      --aw-radius:       10px;
      --aw-z:            2147483647;
      --aw-panel-w:      318px;
    }

    /* ── Botão flutuante ── */
    #a11y-btn {
      position: fixed; bottom: 24px; right: 24px;
      z-index: var(--aw-z);
      width: 54px; height: 54px; border-radius: 50%;
      background: var(--aw-primary); color: var(--aw-active-text);
      font-size: 28px; line-height: 1;
      border: none; cursor: grab;
      box-shadow: 0 4px 20px var(--aw-shadow);
      display: flex; align-items: center; justify-content: center;
      transition: transform .2s, box-shadow .2s;
      outline: none;
      touch-action: none;
    }
    #a11y-btn:active { cursor: grabbing; }
    #a11y-btn:focus-visible { outline: 3px solid #ffcc00; outline-offset: 3px; }
    #a11y-btn:hover { transform: scale(1.08); box-shadow: 0 6px 28px var(--aw-shadow); }
    #a11y-btn[aria-expanded="true"] { background: var(--aw-primary-dark); }
    #a11y-btn span { pointer-events: none; }

    /* ── Painel ── */
    #a11y-panel {
      position: fixed; bottom: 90px; right: 24px;
      z-index: var(--aw-z);
      width: var(--aw-panel-w); max-width: calc(100vw - 16px);
      background: var(--aw-bg); color: var(--aw-text);
      border: 1.5px solid var(--aw-border);
      border-radius: var(--aw-radius);
      box-shadow: 0 8px 48px var(--aw-shadow);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 13.5px; line-height: 1.4;
      display: none; overflow: hidden;
    }
    #a11y-panel.open {
      display: flex; flex-direction: column;
      animation: aw-in .17s ease;
      max-height: calc(100vh - 120px);
    }
    @keyframes aw-in {
      from { opacity: 0; transform: translateY(10px) scale(.98); }
      to   { opacity: 1; transform: translateY(0)  scale(1); }
    }

    /* ── Header do painel ── */
    .aw-header {
      background: var(--aw-primary); color: var(--aw-active-text);
      padding: 13px 16px; font-weight: 700; font-size: 13px;
      letter-spacing: .4px; display: flex; align-items: center;
      justify-content: space-between; flex-shrink: 0;
    }
    .aw-header-title { display: flex; align-items: center; gap: 8px; }
    .aw-close-btn {
      background: rgba(255,255,255,.15); border: none; color: var(--aw-active-text);
      width: 26px; height: 26px; border-radius: 50%;
      cursor: pointer; font-size: 16px; line-height: 1;
      display: flex; align-items: center; justify-content: center;
      transition: background .15s;
    }
    .aw-close-btn:hover { background: rgba(255,255,255,.3); }

    /* ── Corpo scrollável ── */
    .aw-body { padding: 8px 12px 14px; overflow-y: auto; flex: 1; }
    .aw-body::-webkit-scrollbar { width: 4px; }
    .aw-body::-webkit-scrollbar-thumb { background: var(--aw-border); border-radius: 4px; }

    /* ── Seção ── */
    .aw-section-label {
      font-size: 10px; font-weight: 700; letter-spacing: 1.3px;
      text-transform: uppercase; color: #8896a6;
      margin: 10px 0 5px 4px;
    }

    /* ── Linha de toggle ── */
    .aw-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 7px 10px; border-radius: 7px; cursor: pointer;
      transition: background .12s; gap: 8px; user-select: none;
    }
    .aw-row:hover { background: var(--aw-hover); }
    .aw-row.active { background: var(--aw-active); color: var(--aw-active-text); }
    .aw-row-label { display: flex; align-items: center; gap: 9px; font-weight: 500; flex: 1; min-width: 0; }
    .aw-ico { width: 20px; text-align: center; flex-shrink: 0; font-size: .95rem; }

    /* ── Toggle switch ── */
    .aw-toggle { position: relative; width: 36px; height: 20px; flex-shrink: 0; pointer-events: none; }
    .aw-toggle input { opacity: 0; width: 0; height: 0; position: absolute; }
    .aw-toggle-track {
      position: absolute; inset: 0;
      background: #c8d3e0; border-radius: 20px; transition: background .18s;
    }
    .aw-toggle input:checked + .aw-toggle-track { background: #22c55e; }
    .aw-row.active .aw-toggle-track { background: rgba(255,255,255,.3); }
    .aw-toggle-thumb {
      position: absolute; top: 2px; left: 2px;
      width: 16px; height: 16px; background: #fff; border-radius: 50%;
      transition: left .18s; box-shadow: 0 1px 4px rgba(0,0,0,.25);
    }
    .aw-toggle input:checked ~ .aw-toggle-thumb { left: 18px; }

    /* ── Linha de fonte ── */
    .aw-font-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 6px 10px; gap: 6px;
    }
    .aw-font-label { display: flex; align-items: center; gap: 9px; font-weight: 500; }
    .aw-font-controls { display: flex; align-items: center; gap: 4px; }
    .aw-icon-btn {
      width: 28px; height: 28px;
      border: 1.5px solid var(--aw-border); background: var(--aw-bg);
      color: var(--aw-text); border-radius: 6px; cursor: pointer;
      font-size: 13px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      transition: background .12s;
    }
    .aw-icon-btn:hover { background: var(--aw-hover); }
    .aw-font-pct { min-width: 36px; text-align: center; font-size: 12px; font-weight: 700; color: var(--aw-primary); }

    /* ── Chips daltonismo ── */
    .aw-chips { display: flex; flex-wrap: wrap; gap: 5px; margin: 5px 0 2px; padding: 0 4px; }
    .aw-chip {
      padding: 4px 10px; border-radius: 20px;
      border: 1.5px solid var(--aw-border); font-size: 11px; font-weight: 600;
      cursor: pointer; background: var(--aw-bg); color: var(--aw-text);
      transition: background .12s, color .12s; user-select: none;
    }
    .aw-chip:hover { background: var(--aw-hover); }
    .aw-chip.active { background: var(--aw-active); color: var(--aw-active-text); border-color: var(--aw-active); }

    /* ── Botão TTS ── */
    .aw-tts-btn {
      width: 100%; padding: 8px 10px; margin-top: 2px;
      background: var(--aw-hover); border: 1.5px solid var(--aw-border);
      border-radius: 7px; color: var(--aw-text); font-size: 13px; font-weight: 600;
      cursor: pointer; display: flex; align-items: center; gap: 8px;
      transition: background .12s;
    }
    .aw-tts-btn:hover { background: var(--aw-border); }
    .aw-tts-btn.speaking { background: #fff3cd; border-color: #d69e2e; color: #7b5c00; }
    .aw-map { list-style: none; margin: 6px 0 0; padding: 0; max-height: 220px; overflow-y: auto; }
    .aw-map[hidden] { display: none; }
    .aw-map button {
      display: block; width: 100%; padding: 7px 8px; text-align: left; cursor: pointer;
      background: none; border: none; border-radius: 5px; color: var(--aw-text); font: inherit; font-size: 13px;
    }
    .aw-map button:hover, .aw-map button:focus-visible { background: var(--aw-hover); }
    button.aw-chip { font-family: inherit; }
    .aw-tts-status { margin: 6px 0 0; font-size: 12px; line-height: 1.4; color: var(--aw-text); }

    /* ── Botão reset ── */
    #aw-reset {
      width: 100%; margin-top: 10px; padding: 8px 10px;
      background: transparent; border: 1.5px solid #fce8e8;
      border-radius: 7px; color: #c53030; font-size: 12px; font-weight: 700;
      cursor: pointer; transition: background .12s; letter-spacing: .3px;
    }
    #aw-reset:hover { background: #fff5f5; }

    /* ── Divisor ── */
    .aw-divider { height: 1px; background: var(--aw-border); margin: 6px 0; }

    /* ═══════════════════════════════════════════
       EFEITOS APLICADOS NA PÁGINA
    ═══════════════════════════════════════════ */

    /* Filtros de cor do body (modo escuro, inversão, contraste, saturação,
       daltonismo) são combinados em applyFilters(), para poderem coexistir. */

    /* Dark mode — preserva imagens/vídeos */
    body.aw-dark-mode img,
    body.aw-dark-mode video,
    body.aw-dark-mode iframe,
    body.aw-dark-mode canvas,
    body.aw-dark-mode svg:not(.aw-svg-filter) {
      filter: invert(1) hue-rotate(180deg) !important;
    }

    /* Inversão inteligente — inverte a interface e mantém fotos e vídeos */
    body.aw-smart-invert img,
    body.aw-smart-invert video,
    body.aw-smart-invert iframe,
    body.aw-smart-invert canvas,
    body.aw-smart-invert svg { filter: invert(1) !important; }
    body.aw-dark-mode.aw-smart-invert img,
    body.aw-dark-mode.aw-smart-invert video,
    body.aw-dark-mode.aw-smart-invert iframe,
    body.aw-dark-mode.aw-smart-invert canvas,
    body.aw-dark-mode.aw-smart-invert svg { filter: hue-rotate(180deg) !important; }

    html.aw-themed #aw-reset { color: var(--aw-text); }
    html.aw-themed #aw-reset:hover { background: var(--aw-hover); }

    /* Temas — :where mantém a especificidade baixa para os destaques vencerem */
    html.aw-themed, html.aw-themed body { background: var(--aw-page-bg) !important; color: var(--aw-text) !important; }
    body.aw-themed :where(*:not(img, video, canvas, svg, svg *, picture, iframe, [role="img"])) {
      background-color: transparent !important;
      background-image: none !important;
      color: var(--aw-text) !important;
      border-color: var(--aw-border) !important;
      text-shadow: none !important;
    }
    body.aw-themed a, body.aw-themed a:visited { color: var(--aw-accent) !important; }
    body.aw-themed button, body.aw-themed input, body.aw-themed select, body.aw-themed textarea,
    body.aw-themed pre, body.aw-themed code, body.aw-themed [role="button"] {
      background-color: var(--aw-surface) !important;
    }

    /* Fonte dislexia */
    body.aw-dyslexic *,
    body.aw-dyslexic input,
    body.aw-dyslexic textarea,
    body.aw-dyslexic button,
    body.aw-dyslexic select {
      font-family: 'OpenDyslexic', sans-serif !important;
    }

    /* Altura de linha */
    body.aw-line-height * { line-height: 2.2 !important; }

    /* Espaçamento de texto */
    body.aw-text-spacing * {
      letter-spacing: .14em !important;
      word-spacing: .2em !important;
    }

    /* Alinhamento e largura de leitura (WCAG 1.4.8) */
    body.aw-left-align * { text-align: left !important; }
    body.aw-readable-width p,
    body.aw-readable-width li,
    body.aw-readable-width dd,
    body.aw-readable-width blockquote { max-width: 70ch !important; }

    /* Áreas de clique de no mínimo 44px (WCAG 2.5.5) */
    body.aw-large-targets a,
    body.aw-large-targets button,
    body.aw-large-targets summary,
    body.aw-large-targets select,
    body.aw-large-targets label,
    body.aw-large-targets [role="button"],
    body.aw-large-targets input:not([type="hidden"]) {
      min-height: 44px !important; min-width: 44px !important;
    }
    body.aw-large-targets a,
    body.aw-large-targets summary,
    body.aw-large-targets label {
      display: inline-flex !important; align-items: center;
    }

    /* Descrição das imagens */
    .aw-alt-label {
      display: block !important; margin: 4px 0 !important; padding: 4px 8px !important;
      font-size: 14px !important; line-height: 1.4 !important;
      background: #fff3cd !important; color: #3d2f00 !important; border-left: 3px solid #d69e2e !important;
    }

    /* Lupa de texto */
    #aw-mag {
      position: fixed; z-index: var(--aw-z); display: none; pointer-events: none;
      max-width: min(560px, calc(100vw - 16px)); padding: 12px 16px;
      background: var(--aw-bg); color: var(--aw-text); border: 2px solid var(--aw-primary);
      border-radius: 8px; box-shadow: 0 6px 28px var(--aw-shadow);
      font: 600 28px/1.35 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      overflow-wrap: anywhere;
    }
    #aw-mag.show { display: block; }

    /* Pausar animações */
    html.aw-pause-anim { scroll-behavior: auto !important; }
    body.aw-pause-anim *,
    body.aw-pause-anim *::before,
    body.aw-pause-anim *::after {
      animation-play-state: paused !important;
      transition-duration: 0ms !important;
      scroll-behavior: auto !important;
    }

    /* Cursor grande */
    body.aw-big-cursor,
    body.aw-big-cursor *,
    #a11y-widget-root.aw-big-cursor * {
      cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'%3E%3Cpath d='M8 4l20 14-9 2-5 10z' fill='%23000' stroke='%23fff' stroke-width='2'/%3E%3C/svg%3E") 6 4, auto !important;
    }

    /* Foco sempre visível */
    body.aw-focus-visible *:focus,
    #a11y-widget-root.aw-focus-visible *:focus {
      outline: 3px solid #ffcc00 !important;
      outline-offset: 3px !important;
      border-radius: 3px !important;
    }

    /* Destacar links */
    body.aw-highlight-links a,
    body.aw-highlight-links a:visited {
      background-color: #fff3cd !important;
      color: #005fa3 !important;
      text-decoration: underline 2px #005fa3 !important;
      text-underline-offset: 3px !important;
      padding: 1px 3px !important;
      border-radius: 3px !important;
    }

    /* Destacar títulos */
    body.aw-highlight-headings h1,
    body.aw-highlight-headings h2,
    body.aw-highlight-headings h3,
    body.aw-highlight-headings h4,
    body.aw-highlight-headings h5,
    body.aw-highlight-headings h6 {
      border-left: 4px solid #1A4A8A !important;
      padding-left: 10px !important;
      background-color: #e8f0fe !important;
      border-radius: 0 4px 4px 0 !important;
    }

    body.aw-themed.aw-highlight-headings h1,
    body.aw-themed.aw-highlight-headings h2,
    body.aw-themed.aw-highlight-headings h3,
    body.aw-themed.aw-highlight-headings h4,
    body.aw-themed.aw-highlight-headings h5,
    body.aw-themed.aw-highlight-headings h6 {
      background-color: var(--aw-surface) !important;
      border-left-color: var(--aw-accent) !important;
    }

    /* Ocultar imagens */
    body.aw-hide-images img,
    body.aw-hide-images [role="img"],
    body.aw-hide-images picture { visibility: hidden !important; }

    /* Filtros de daltonismo (SVG) */
    .aw-svg-filter { position: absolute; width: 0; height: 0; overflow: hidden; }

    /* Guia de leitura */
    #a11y-reading-guide {
      position: fixed; left: 0; right: 0;
      pointer-events: none; z-index: calc(var(--aw-z) - 1);
      display: none;
    }
    #a11y-reading-guide.active { display: block; }
    #a11y-reading-guide .rg-mask-top,
    #a11y-reading-guide .rg-mask-bottom {
      position: fixed; left: 0; right: 0;
      background: rgba(0,0,0,.55);
    }
    #a11y-reading-guide .rg-line {
      position: fixed; left: 0; right: 0;
      height: 36px;
      border-top: 2px solid rgba(255,220,0,.7);
      border-bottom: 2px solid rgba(255,220,0,.7);
      background: rgba(255,255,200,.08);
    }
  `;

  // Protanopia, deuteranopia e tritanopia: Daltonizer do Android, modo Correction.
  // https://android.googlesource.com/platform/frameworks/native/+/refs/heads/master/services/surfaceflinger/Effects/Daltonizer.cpp
  // Monocromia: luminância da Rec. ITU-R BT.709.
  const COLOR_FILTERS_SVG = `
    <svg class="aw-svg-filter" aria-hidden="true" focusable="false"
         xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="aw-f-protanopia" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix"
            values="0.46111 0.53889 0 0 0
                    0.37754 0.62246 0 0 0
                    0.30974 -0.30974 1 0 0
                    0 0 0 1 0"/>
        </filter>
        <filter id="aw-f-deuteranopia" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix"
            values="-0.01672 1.01672 0 0 0
                    0.07530 0.92470 0 0 0
                    -0.36845 0.36845 1 0 0
                    0 0 0 1 0"/>
        </filter>
        <filter id="aw-f-tritanopia" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix"
            values="1 -1.15102 1.15102 0 0
                    0 0.11263 0.88737 0 0
                    0 0.14975 0.85025 0 0
                    0 0 0 1 0"/>
        </filter>
        <filter id="aw-f-monochromia" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix"
            values="0.2126 0.7152 0.0722 0 0
                    0.2126 0.7152 0.0722 0 0
                    0.2126 0.7152 0.0722 0 0
                    0 0 0 1 0"/>
        </filter>
      </defs>
    </svg>
  `;

  // ─── HTML do painel ────────────────────────────────────────────────────────
  function panelHTML() {
    return `
      <button id="a11y-btn"
        aria-expanded="false" aria-haspopup="dialog"
        aria-label="Abrir central de acessibilidade"
        title="Acessibilidade (Alt+A)">
        <span aria-hidden="true">♿&#xFE0E;</span>
      </button>

      <div id="a11y-panel" role="dialog"
           aria-label="Central de acessibilidade" aria-modal="false">

        <div class="aw-header">
          <span class="aw-header-title">
            <span aria-hidden="true">♿</span> Central de acessibilidade
          </span>
          <button class="aw-close-btn" id="aw-close" aria-label="Fechar painel">✕</button>
        </div>

        <div class="aw-body">

          <!-- PERFIS RÁPIDOS -->
          <div class="aw-section-label">Perfis rápidos</div>
          <div class="aw-chips" id="aw-presets">
            ${[['low_vision','Baixa visão'],['dyslexia','Dislexia'],['attention','TDAH / foco'],
               ['motor','Motora'],['seizure','Sensível a estímulos']]
              .map(([id, name]) => `<button type="button" class="aw-chip aw-preset" aria-pressed="false" data-preset="${id}">${name}</button>`).join('')}
          </div>

          <!-- TEMAS -->
          <div class="aw-section-label">Tema</div>
          <div class="aw-chips" id="aw-chips-theme" role="radiogroup" aria-label="Tema">
            ${[['default','Original'],['base','Padrão'],['high_contrast','Alto contraste'],['kuro','Kuro'],
               ['pink_void','PinkVoid'],['red_void','RedVoid'],['yellow_void','YellowVoid'],
               ['green_void','GreenVoid'],['blue_void','BlueVoid']]
              .map(([id, name]) => `<span class="aw-chip" role="radio" tabindex="0" data-family="${id}">${name}</span>`).join('')}
          </div>
          <div class="aw-section-label">Perfil do tema</div>
          <div class="aw-chips" id="aw-chips-profile" role="radiogroup" aria-label="Perfil do tema">
            <span class="aw-chip" role="radio" tabindex="0" data-profile="light">Claro</span>
            <span class="aw-chip" role="radio" tabindex="0" data-profile="dark">Escuro</span>
          </div>

          <!-- VISUAL -->
          <div class="aw-section-label">Visão</div>

          ${row('aw-sat',      '🌈', 'Aumentar saturação')}
          ${row('aw-images',   '🖼',  'Ocultar imagens')}

          <!-- FILTROS DE COR -->
          <div class="aw-section-label">Filtros de cor</div>
          <div class="aw-chips" id="aw-chips-cb" role="radiogroup" aria-label="Filtro de cor">
            <span class="aw-chip" role="radio" tabindex="0" data-cb="none">Nenhum</span>
            <span class="aw-chip" role="radio" tabindex="0" data-cb="invert">Inverter</span>
            <span class="aw-chip" role="radio" tabindex="0" data-cb="smart_invert">Inversão inteligente</span>
            <span class="aw-chip" role="radio" tabindex="0" data-cb="protanopia">Protanopia</span>
            <span class="aw-chip" role="radio" tabindex="0" data-cb="deuteranopia">Deuteranopia</span>
            <span class="aw-chip" role="radio" tabindex="0" data-cb="tritanopia">Tritanopia</span>
            <span class="aw-chip" role="radio" tabindex="0" data-cb="monochromia">Monocromia</span>
          </div>

          <div class="aw-divider"></div>

          <!-- TIPOGRAFIA -->
          <div class="aw-section-label">Tipografia</div>

          <div class="aw-font-row">
            <span class="aw-font-label">
              <span class="aw-ico" aria-hidden="true">🔤</span>
              <span>Tamanho do texto</span>
            </span>
            <div class="aw-font-controls">
              <button class="aw-icon-btn" id="aw-font-dec" aria-label="Diminuir texto">A−</button>
              <span class="aw-font-pct" id="aw-font-pct" aria-live="polite">100%</span>
              <button class="aw-icon-btn" id="aw-font-inc" aria-label="Aumentar texto">A+</button>
            </div>
          </div>

          ${row('aw-dyslexic', '📖', 'Fonte dislexia (OpenDyslexic)')}
          ${row('aw-lheight',  '↕',  'Aumentar altura de linha')}
          ${row('aw-spacing',  '↔',  'Espaçamento de texto')}
          ${row('aw-left',     '⬅',  'Alinhar texto à esquerda')}
          ${row('aw-width',    '📐', 'Limitar largura do texto')}
          ${row('aw-textmag',  '🔍', 'Lupa de texto')}

          <div class="aw-divider"></div>

          <!-- CONTEÚDO -->
          <div class="aw-section-label">Conteúdo</div>

          ${row('aw-links',    '🔗', 'Destacar links')}
          ${row('aw-headings', '📑', 'Destacar títulos')}
          ${row('aw-alt',      '🏷',  'Mostrar descrição das imagens')}

          <button class="aw-tts-btn" id="aw-map-btn" aria-expanded="false" aria-controls="aw-map">
            <span aria-hidden="true">🗺</span>
            <span>Mapa da página</span>
          </button>
          <ul class="aw-map" id="aw-map" hidden></ul>

          <div class="aw-divider"></div>

          <!-- MOTOR / MOVIMENTO -->
          <div class="aw-section-label">Motor / Movimento</div>

          ${row('aw-anim',    '⏸',  'Pausar animações CSS')}
          ${row('aw-videos',  '🎬', 'Pausar vídeos')}
          ${row('aw-cursor',  '🖱',  'Cursor grande')}
          ${row('aw-focus',   '🎯', 'Destacar foco do teclado')}
          ${row('aw-guide',   '📏', 'Guia de leitura')}
          ${row('aw-targets', '👆', 'Aumentar áreas de clique')}

          <div class="aw-divider"></div>

          <!-- ÁUDIO -->
          <div class="aw-section-label">Áudio</div>

          ${row('aw-mute',     '🔇', 'Silenciar sons da página')}
          ${row('aw-captions', '💬', 'Ativar legendas dos vídeos')}

          <button class="aw-tts-btn" id="aw-page-btn" aria-label="Ler a página em voz alta">
            <span aria-hidden="true">📄</span>
            <span id="aw-page-label">Ler a página</span>
          </button>
          <button class="aw-tts-btn" id="aw-tts-btn"
            aria-label="Ler texto selecionado em voz alta">
            <span aria-hidden="true">🔊</span>
            <span id="aw-tts-label">Ler texto selecionado</span>
          </button>
          <p class="aw-tts-status" id="aw-tts-status" role="status"></p>
          <div class="aw-section-label">Velocidade da voz</div>
          <div class="aw-chips" id="aw-chips-rate" role="radiogroup" aria-label="Velocidade da voz">
            ${TTS_RATES.map(rate => `<span class="aw-chip" role="radio" tabindex="0" data-rate="${rate}">${String(rate).replace('.', ',')}x</span>`).join('')}
          </div>

          <button id="aw-reset" aria-label="Restaurar todas as configurações padrão">
            ↺ Restaurar padrões
          </button>

        </div>
      </div>

      <div id="aw-mag" aria-hidden="true"></div>

      <!-- Guia de leitura -->
      <div id="${GUIDE_ID}" aria-hidden="true">
        <div class="rg-mask-top"></div>
        <div class="rg-line"></div>
        <div class="rg-mask-bottom"></div>
      </div>

      ${COLOR_FILTERS_SVG}
    `;
  }

  function row(id, ico, label) {
    return `
      <div class="aw-row" id="${id}" role="button" tabindex="0" aria-pressed="false">
        <span class="aw-row-label">
          <span class="aw-ico" aria-hidden="true">${ico}</span>
          <span>${label}</span>
        </span>
        <span class="aw-toggle" aria-hidden="true">
          <input type="checkbox" id="${id}-chk" tabindex="-1">
          <span class="aw-toggle-track"></span>
          <span class="aw-toggle-thumb"></span>
        </span>
      </div>`;
  }

  // ─── Aplicação dos efeitos ─────────────────────────────────────────────────
  const CLASS_MAP = {
    darkMode:          'aw-dark-mode',
    invertColors:      'aw-invert',
    highContrast:      'aw-high-contrast',
    saturationBoost:   'aw-saturation',
    dyslexicFont:      'aw-dyslexic',
    lineHeight:        'aw-line-height',
    textSpacing:       'aw-text-spacing',
    highlightLinks:    'aw-highlight-links',
    highlightHeadings: 'aw-highlight-headings',
    hideImages:        'aw-hide-images',
    pauseAnimations:   'aw-pause-anim',
    bigCursor:         'aw-big-cursor',
    focusVisible:      'aw-focus-visible',
    leftAlign:         'aw-left-align',
    readableWidth:     'aw-readable-width',
    largeTargets:      'aw-large-targets',
  };

  function applyAll() {
    const b = document.body;
    Object.entries(CLASS_MAP).forEach(([key, cls]) =>
      b.classList.toggle(cls, !!prefs[key])
    );
    // O widget fica fora do body; cursor e foco também valem dentro do painel
    const root = document.getElementById(WIDGET_ID);
    if (root) {
      root.classList.toggle('aw-big-cursor', !!prefs.bigCursor);
      root.classList.toggle('aw-focus-visible', !!prefs.focusVisible);
    }
    b.classList.toggle('aw-smart-invert', prefs.colorBlind === 'smart_invert');
    applyTheme();
    applyFilters();
    document.documentElement.classList.toggle('aw-pause-anim', !!prefs.pauseAnimations);
    applyFontSize();
    applyPageContent();
    applyReadingGuide();
  }

  // Os valores vêm só de THEMES; prefs.theme já passou pela lista permitida.
  const THEME_VARS = {
    '--aw-page-bg': 'bg', '--aw-surface': 'surface', '--aw-accent': 'accent',
    '--aw-primary': 'accent', '--aw-primary-dark': 'accent', '--aw-active': 'accent',
    '--aw-active-text': 'onAccent', '--aw-bg': 'surface', '--aw-text': 'text',
    '--aw-border': 'border', '--aw-hover': 'bg',
  };

  // O nome salvo junta família e perfil: kuro (escuro), kuro_light (claro).
  function themeParts(theme) {
    if (theme === 'default') return { family: 'default', profile: null };
    if (theme === 'light' || theme === 'dark') return { family: 'base', profile: theme };
    if (theme.endsWith('_light')) return { family: theme.slice(0, -6), profile: 'light' };
    return { family: theme, profile: 'dark' };
  }

  function themeName(family, profile) {
    if (family === 'default') return 'default';
    if (family === 'base') return profile;
    return profile === 'light' ? family + '_light' : family;
  }

  function activeThemeName() {
    if (prefs.theme !== 'default') return prefs.theme;
    return prefs.highContrast ? 'high_contrast' : prefs.darkMode ? 'dark' : 'default';
  }

  function chooseTheme(family, profile) {
    const current = themeParts(activeThemeName());
    const nextFamily = family || (current.family === 'default' ? 'base' : current.family);
    const nextProfile = profile || current.profile || (nextFamily === 'base' ? 'light' : 'dark');
    prefs.theme = themeName(nextFamily, nextProfile);
    prefs.darkMode = false;
    prefs.highContrast = false;
  }

  function clearTheme() {
    const html = document.documentElement;
    Object.keys(THEME_VARS).forEach(name => html.style.removeProperty(name));
    html.classList.remove('aw-themed');
    if (document.body) document.body.classList.remove('aw-themed');
  }

  function applyTheme() {
    const theme = prefs.theme === 'default' ? null : THEMES[prefs.theme];
    clearTheme();
    if (!theme) return;
    const html = document.documentElement;
    Object.entries(THEME_VARS).forEach(([name, field]) => html.style.setProperty(name, theme[field]));
    html.classList.add('aw-themed');
    document.body.classList.add('aw-themed');
  }

  const CB_FILTERS = {
    protanopia:   "url('#aw-f-protanopia')",
    deuteranopia: "url('#aw-f-deuteranopia')",
    tritanopia:   "url('#aw-f-tritanopia')",
    monochromia:  "url('#aw-f-monochromia')",
    smart_invert: 'invert(1)',
  };

  // Combina todos os filtros ativos num único `filter` no body. O widget fica
  // fora do body (ver injectHTML), então não é afetado nem perde o position: fixed.
  function applyFilters() {
    const f = [];
    if (prefs.darkMode)        f.push('invert(1) hue-rotate(180deg)');
    if (prefs.invertColors)    f.push('invert(1)');
    if (prefs.highContrast)    f.push('contrast(2.4)');
    if (prefs.saturationBoost) f.push('saturate(3) contrast(1.1)');
    if (CB_FILTERS[prefs.colorBlind]) f.push(CB_FILTERS[prefs.colorBlind]);
    if (f.length) document.body.style.setProperty('filter', f.join(' '), 'important');
    else document.body.style.removeProperty('filter');
  }

  function applyFontSize() {
    document.documentElement.style.fontSize =
      prefs.fontSize === 0 ? '' : (100 + prefs.fontSize * 10) + '%';
  }

  function applyVideos() {
    document.querySelectorAll('video').forEach(v => {
      if (prefs.pauseVideos) {
        if (!v.paused || v.autoplay) v.dataset.awPaused = '1';
        v.pause(); v.autoplay = false;
      } else if (v.dataset.awPaused) {
        // Retoma apenas os vídeos que o widget pausou
        delete v.dataset.awPaused;
        v.autoplay = true;
        const p = v.play();
        if (p && p.catch) p.catch(() => {});
      }
    });
  }

  // Som: só restaura o que o widget silenciou.
  function applyMute() {
    document.querySelectorAll('video, audio').forEach(media => {
      if (prefs.muteMedia) {
        if (!media.muted) { media.dataset.awMuted = '1'; media.muted = true; }
      } else if (media.dataset.awMuted) {
        delete media.dataset.awMuted;
        media.muted = false;
      }
    });
  }

  // Legendas: liga a faixa no idioma da página, ou a primeira disponível.
  function applyCaptions() {
    const pageLang = (document.documentElement.lang || '').toLowerCase().split('-')[0];
    document.querySelectorAll('video').forEach(video => {
      if (!video.textTracks) return;
      const tracks = Array.from(video.textTracks).filter(t => t.kind === 'captions' || t.kind === 'subtitles');
      if (prefs.forceCaptions) {
        if (!tracks.length || tracks.some(t => t.mode === 'showing')) return;
        const track = tracks.find(t => (t.language || '').toLowerCase().split('-')[0] === pageLang) || tracks[0];
        track.mode = 'showing';
        captionsShown.add(track);
      } else {
        tracks.forEach(t => {
          if (captionsShown.has(t)) { t.mode = 'disabled'; captionsShown.delete(t); }
        });
      }
    });
  }

  // Descrição das imagens: o texto entra por textContent, nunca como HTML.
  function applyAltText() {
    document.querySelectorAll('img').forEach(img => {
      const current = altLabels.get(img);
      const alt = img.getAttribute('alt');
      if (!prefs.showAltText || alt === '') {
        if (current) { current.remove(); altLabels.delete(img); }
        return;
      }
      const text = alt === null ? 'Imagem sem descrição' : 'Imagem: ' + alt;
      if (current) { if (current.textContent !== text) current.textContent = text; return; }
      const label = document.createElement('span');
      label.className = 'aw-alt-label';
      label.textContent = text;
      const anchor = img.parentElement && img.parentElement.tagName === 'PICTURE' ? img.parentElement : img;
      anchor.insertAdjacentElement('afterend', label);
      altLabels.set(img, label);
    });
  }

  function applyPageContent() {
    applyVideos();
    applyMute();
    applyCaptions();
    applyAltText();
    if (!prefs.textMagnifier) hideMagnifier();
  }

  // Desfaz o que foi inserido ou alterado nos elementos da própria página.
  function clearPageContent() {
    document.querySelectorAll('.aw-alt-label').forEach(label => label.remove());
    altLabels = new WeakMap();
    document.querySelectorAll('[data-aw-muted]').forEach(media => {
      delete media.dataset.awMuted;
      media.muted = false;
    });
    document.querySelectorAll('video').forEach(video => {
      if (!video.textTracks) return;
      Array.from(video.textTracks).forEach(t => {
        if (captionsShown.has(t)) { t.mode = 'disabled'; captionsShown.delete(t); }
      });
    });
  }

  // ─── Lupa de texto ─────────────────────────────────────────────────────────
  // Lê só texto visível da página; nunca o valor de campos de formulário.
  const MAG_SELECTOR = 'p, li, a, button, h1, h2, h3, h4, h5, h6, td, th, label, dt, dd, blockquote, figcaption, summary';

  function hideMagnifier() {
    const mag = document.getElementById('aw-mag');
    if (mag) mag.classList.remove('show');
  }

  function showMagnifier(target, x, y) {
    const mag = document.getElementById('aw-mag');
    if (!prefs.textMagnifier || !mag || !target.closest) return;
    const block = target.closest(MAG_SELECTOR);
    if (!block || !document.body.contains(block)) { hideMagnifier(); return; }
    const text = (block.innerText || block.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (!text) { hideMagnifier(); return; }
    mag.textContent = text;
    mag.classList.add('show');
    const box = mag.getBoundingClientRect();
    const left = Math.max(8, Math.min(x + 16, window.innerWidth - box.width - 8));
    const below = y + 20;
    const top = below + box.height + 8 > window.innerHeight ? Math.max(8, y - box.height - 16) : below;
    mag.style.left = left + 'px';
    mag.style.top = top + 'px';
  }

  function initMagnifier() {
    on(document, 'mouseover', e => showMagnifier(e.target, e.clientX, e.clientY));
    on(document, 'mouseout', e => { if (!e.relatedTarget) hideMagnifier(); });
    on(document, 'focusin', e => {
      if (!e.target.getBoundingClientRect) return;
      const rect = e.target.getBoundingClientRect();
      showMagnifier(e.target, rect.left, rect.bottom);
    });
    on(document, 'keydown', e => { if (e.key === 'Escape') hideMagnifier(); });
    on(window, 'scroll', hideMagnifier, { passive: true });
  }

  // ─── Mapa da página ────────────────────────────────────────────────────────
  function goToElement(element) {
    if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1');
    if (element.scrollIntoView) element.scrollIntoView({ block: 'start' });
    element.focus({ preventScroll: true });
    const panel = document.getElementById('a11y-panel');
    panel.classList.remove('open');
    document.getElementById('a11y-btn').setAttribute('aria-expanded', 'false');
  }

  function buildPageMap() {
    const list = document.getElementById('aw-map');
    list.textContent = '';
    const add = (label, element, indent) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.style.paddingLeft = (8 + indent * 12) + 'px';
      button.addEventListener('click', () => goToElement(element));
      item.appendChild(button);
      list.appendChild(item);
    };
    const main = document.querySelector('main, [role="main"]');
    if (main) add('Ir para o conteúdo principal', main, 0);
    document.querySelectorAll('h1, h2, h3').forEach(heading => {
      const label = (heading.textContent || '').replace(/\s+/g, ' ').trim();
      if (label && !heading.closest('[hidden]')) add(label.slice(0, 100), heading, Number(heading.tagName[1]) - 1);
    });
    if (!list.children.length) {
      const empty = document.createElement('li');
      empty.textContent = 'Esta página não tem títulos.';
      list.appendChild(empty);
    }
  }

  function togglePageMap() {
    const button = document.getElementById('aw-map-btn');
    const list = document.getElementById('aw-map');
    const open = list.hidden;
    if (open) buildPageMap();
    list.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }

  // ─── Perfis rápidos ────────────────────────────────────────────────────────
  function presetActive(id) {
    return Object.entries(PRESETS[id]).every(([key, value]) => prefs[key] === value);
  }

  function togglePreset(id) {
    const preset = PRESETS[id];
    const turnOff = presetActive(id);
    Object.keys(preset).forEach(key => { prefs[key] = turnOff ? defaults[key] : preset[key]; });
    if (preset.theme && !turnOff) { prefs.darkMode = false; prefs.highContrast = false; }
    savePrefs(); applyAll(); syncUI();
  }

  function applyReadingGuide() {
    const guide = document.getElementById(GUIDE_ID);
    if (!guide) return;
    guide.classList.toggle('active', prefs.readingGuide);
  }

  // ─── Sincroniza a UI com prefs ─────────────────────────────────────────────
  const ROW_KEY_MAP = {
    'aw-sat':      'saturationBoost',
    'aw-images':   'hideImages',
    'aw-dyslexic': 'dyslexicFont',
    'aw-lheight':  'lineHeight',
    'aw-spacing':  'textSpacing',
    'aw-links':    'highlightLinks',
    'aw-headings': 'highlightHeadings',
    'aw-anim':     'pauseAnimations',
    'aw-videos':   'pauseVideos',
    'aw-cursor':   'bigCursor',
    'aw-focus':    'focusVisible',
    'aw-guide':    'readingGuide',
    'aw-left':     'leftAlign',
    'aw-width':    'readableWidth',
    'aw-textmag':  'textMagnifier',
    'aw-alt':      'showAltText',
    'aw-targets':  'largeTargets',
    'aw-mute':     'muteMedia',
    'aw-captions': 'forceCaptions',
  };

  function syncUI() {
    Object.entries(ROW_KEY_MAP).forEach(([rowId, prefKey]) => {
      const row = document.getElementById(rowId);
      const chk = document.getElementById(rowId + '-chk');
      const val = !!prefs[prefKey];
      if (row) { row.classList.toggle('active', val); row.setAttribute('aria-pressed', String(val)); }
      if (chk)   chk.checked = val;
    });

    const active = themeParts(activeThemeName());
    const activeFilter = prefs.invertColors ? 'invert' : prefs.colorBlind;
    document.querySelectorAll('.aw-preset').forEach(button => {
      const on = presetActive(button.dataset.preset);
      button.classList.toggle('active', on);
      button.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('.aw-chip:not(.aw-preset)').forEach(chip => {
      const on = chip.dataset.rate ? Number(chip.dataset.rate) === prefs.ttsRate
        : chip.dataset.family ? chip.dataset.family === active.family
        : chip.dataset.profile ? chip.dataset.profile === active.profile
        : chip.dataset.cb === activeFilter;
      chip.classList.toggle('active', on);
      chip.setAttribute('aria-checked', String(on));
    });

    const pctEl = document.getElementById('aw-font-pct');
    if (pctEl) pctEl.textContent = (100 + prefs.fontSize * 10) + '%';
  }

  // ─── Guia de leitura (segue o mouse) ──────────────────────────────────────
  function initReadingGuide() {
    const guide   = document.getElementById(GUIDE_ID);
    const maskTop = guide.querySelector('.rg-mask-top');
    const line    = guide.querySelector('.rg-line');
    const maskBot = guide.querySelector('.rg-mask-bottom');
    const H = 36;

    on(document, 'mousemove', function (e) {
      if (!prefs.readingGuide) return;
      const y = e.clientY - H / 2;
      maskTop.style.cssText = `top:0; height:${Math.max(0, y)}px`;
      line.style.cssText    = `top:${y}px; height:${H}px`;
      maskBot.style.cssText = `top:${y + H}px; bottom:0; height:auto`;
    });
  }

  // ─── Text-to-Speech ────────────────────────────────────────────────────────
  const TTS_CHUNK_MAX   = 180;   // o Chrome corta falas longas; o Android recusa textos grandes
  const TTS_START_LIMIT = 6000;  // sem motor de voz, alguns navegadores nunca respondem
  const TTS_VOICES_WAIT = 1500;  // o Chrome carrega as vozes depois da primeira consulta
  const TTS_NO_VOICE    = 'Não foi possível ler: este navegador ou sistema não tem voz disponível. Instale uma voz ou tente outro navegador.';
  const TTS_INSTALL_HELP = ' Linux: sudo apt install speech-dispatcher espeak-ng. Windows: Configurações, Hora e idioma, Fala. Mac: Ajustes, Acessibilidade, Conteúdo falado. Depois reinicie o navegador.';

  function setTtsStatus(message) {
    const status = document.getElementById('aw-tts-status');
    if (status) status.textContent = message;
  }

  function splitForSpeech(text) {
    const chunks = [];
    let rest = text.replace(/\s+/g, ' ').trim();
    while (rest.length > TTS_CHUNK_MAX) {
      const head = rest.slice(0, TTS_CHUNK_MAX);
      let cut = Math.max(head.lastIndexOf('. '), head.lastIndexOf('! '), head.lastIndexOf('? ')) + 1;
      if (cut < TTS_CHUNK_MAX / 2) cut = head.lastIndexOf(' ');
      if (cut <= 0) cut = TTS_CHUNK_MAX;
      chunks.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) chunks.push(rest);
    return chunks;
  }

  function pickVoice(lang) {
    const wanted = lang.toLowerCase().replace('_', '-');
    const base = wanted.split('-')[0];
    const normalized = (voice) => voice.lang.toLowerCase().replace('_', '-');
    const voices = window.speechSynthesis.getVoices();
    return voices.find(v => normalized(v) === wanted)
      || voices.find(v => normalized(v).split('-')[0] === base)
      || null;
  }

  // Chamada única: espera as vozes carregarem (ou o tempo esgotar) antes de falar.
  function whenVoicesReady(callback) {
    const synth = window.speechSynthesis;
    if (synth.getVoices().length > 0) { callback(); return; }
    let done = false;
    const timer = setTimeout(finish, TTS_VOICES_WAIT);
    function finish() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (synth.removeEventListener) synth.removeEventListener('voiceschanged', finish);
      callback();
    }
    if (synth.addEventListener) synth.addEventListener('voiceschanged', finish);
  }

  // Sem nenhuma voz instalada, a mensagem diz como instalar; com voz, diz que o motor não respondeu.
  function speechFailureMessage() {
    const noVoices = window.speechSynthesis.getVoices().length === 0;
    return noVoices ? TTS_NO_VOICE + TTS_INSTALL_HELP : TTS_NO_VOICE;
  }

  function finishSpeech(message) {
    if (ttsSession) clearTimeout(ttsSession.watchdog);
    ttsSession = null;
    speechActive = false;
    updateTtsBtn();
    setTtsStatus(message || '');
  }

  function stopSpeech() {
    finishSpeech();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function speakNextChunk(session) {
    if (session !== ttsSession) return;
    if (session.index >= session.chunks.length) { finishSpeech(); return; }

    const utter = new SpeechSynthesisUtterance(session.chunks[session.index++]);
    utter.lang = session.lang;
    utter.rate = prefs.ttsRate;
    if (session.voice) utter.voice = session.voice;
    session.utter = utter;  // mantém a referência: o Chrome perde os eventos sem ela

    utter.onstart = () => { clearTimeout(session.watchdog); };
    utter.onend = () => { clearTimeout(session.watchdog); speakNextChunk(session); };
    utter.onerror = (event) => {
      if (session !== ttsSession) return;
      if (event.error === 'canceled' || event.error === 'interrupted') { finishSpeech(); return; }
      finishSpeech(event.error === 'not-allowed'
        ? 'O navegador bloqueou a leitura em voz alta nesta página.'
        : speechFailureMessage());
    };

    clearTimeout(session.watchdog);
    session.watchdog = setTimeout(() => {
      if (session !== ttsSession) return;
      finishSpeech(speechFailureMessage());
      window.speechSynthesis.cancel();
    }, TTS_START_LIMIT);
    window.speechSynthesis.speak(utter);
  }

  function speakSelection() {
    if (!('speechSynthesis' in window)) {
      setTtsStatus('Seu navegador não suporta leitura em voz alta.');
      return;
    }
    if (speechActive) { stopSpeech(); return; }

    const text = window.getSelection().toString().trim() || lastSelection;
    if (!text) {
      setTtsStatus('Selecione um texto na página para ler em voz alta.');
      return;
    }
    startSpeech(text, 'selection');
  }

  // Lê só o conteúdo da página: o próprio painel do widget fica de fora.
  function pageText() {
    const root = document.querySelector('main, [role="main"], article') || document.body;
    const widget = document.getElementById(WIDGET_ID);
    const previous = widget ? widget.style.display : '';
    if (widget) widget.style.display = 'none';
    try {
      if (typeof root.innerText === 'string') return root.innerText.trim();
      const copy = root.cloneNode(true);
      copy.querySelectorAll('script, style, noscript').forEach(node => node.remove());
      const ownCopy = copy.querySelector('#' + WIDGET_ID);
      if (ownCopy) ownCopy.remove();
      return (copy.textContent || '').trim();
    } finally {
      if (widget) widget.style.display = previous;
    }
  }

  function speakPage() {
    if (!('speechSynthesis' in window)) {
      setTtsStatus('Seu navegador não suporta leitura em voz alta.');
      return;
    }
    if (speechActive) { stopSpeech(); return; }
    const text = pageText();
    if (!text) { setTtsStatus('Não há texto para ler nesta página.'); return; }
    startSpeech(text, 'page');
  }

  function startSpeech(text, source) {
    // Uma fala anterior travada bloquearia a fila inteira.
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    const lang = document.documentElement.lang || 'pt-BR';
    const session = { source, chunks: splitForSpeech(text), index: 0, lang, voice: null, utter: null, watchdog: null };
    ttsSession = session;
    speechActive = true;
    updateTtsBtn();
    setTtsStatus('');
    whenVoicesReady(() => {
      if (session !== ttsSession) return;
      session.voice = pickVoice(lang);
      speakNextChunk(session);
    });
  }

  // No celular, tocar no botão ou no painel desfaz a seleção antes do clique.
  // Guarda o último trecho selecionado na página e esquece ao tocar fora do widget.
  function bindSelectionMemory() {
    const insideWidget = (node) => {
      const root = document.getElementById(WIDGET_ID);
      return !!(root && node && root.contains(node));
    };
    on(document, 'pointerdown', (event) => {
      if (!insideWidget(event.target)) lastSelection = '';
    }, true);
    on(document, 'selectionchange', () => {
      const selection = window.getSelection();
      if (!selection || insideWidget(selection.anchorNode)) return;
      const text = selection.toString().trim();
      if (text) lastSelection = text;
    });
  }

  function updateTtsBtn() {
    const btn   = document.getElementById('aw-tts-btn');
    const label = document.getElementById('aw-tts-label');
    if (!btn) return;
    const source = ttsSession ? ttsSession.source : null;
    const pageBtn = document.getElementById('aw-page-btn');
    const pageLabel = document.getElementById('aw-page-label');
    if (pageBtn) pageBtn.classList.toggle('speaking', source === 'page');
    if (pageLabel) pageLabel.textContent = source === 'page' ? 'Parar leitura' : 'Ler a página';
    btn.classList.toggle('speaking', source === 'selection');
    if (label) label.textContent = source === 'selection' ? 'Parar leitura' : 'Ler texto selecionado';
  }

  // ─── Evento de toggle de linha ────────────────────────────────────────────
  function togglePref(prefKey) {
    prefs[prefKey] = !prefs[prefKey];
    savePrefs();
    applyAll();
    syncUI();
  }

  // ─── Botão arrastável ──────────────────────────────────────────────────────
  const DRAG_KEY = 'a11y-widget-pos';

  function saveBtnPos(bottom, right) {
    try { localStorage.setItem(DRAG_KEY, JSON.stringify({ bottom, right })); }
    catch (_) {}
  }

  function loadBtnPos() {
    try { return JSON.parse(localStorage.getItem(DRAG_KEY) || 'null'); }
    catch (_) { return null; }
  }

  function clamp(val, min, max) { return Math.min(Math.max(val, min), max); }

  // Referência de top/right/bottom em elementos position: fixed. A janela (innerWidth/innerHeight)
  // é o bloco de contenção do fixed; o clientWidth/clientHeight do <html> sem a barra de rolagem
  // às vezes é menor que a tela (WebView de app Android com <html> de altura do conteúdo). Usar o
  // maior dos dois evita que o painel e o arrasto fiquem presos num quadradinho. No desktop, a
  // diferença é só a barra de rolagem.
  function viewW() { return Math.max(document.documentElement.clientWidth  || 0, window.innerWidth  || 0); }
  function viewH() { return Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0); }

  // Abre o painel acima ou abaixo do botão (onde houver mais espaço),
  // sempre dentro da janela.
  function positionPanel() {
    const btn   = document.getElementById('a11y-btn');
    const panel = document.getElementById('a11y-panel');
    if (!btn || !panel || !panel.classList.contains('open')) return;
    const GAP = 12, M = 8;
    const r = btn.getBoundingClientRect();
    const above = r.top - GAP - M;
    const below = viewH() - r.bottom - GAP - M;
    const right = clamp(viewW() - r.right, M,
                        Math.max(M, viewW() - panel.offsetWidth - M));
    panel.style.left  = 'auto';
    panel.style.right = right + 'px';
    if (above >= below) {
      panel.style.top    = 'auto';
      panel.style.bottom = (viewH() - r.top + GAP) + 'px';
      panel.style.maxHeight = Math.max(160, above) + 'px';
    } else {
      panel.style.bottom = 'auto';
      panel.style.top    = (r.bottom + GAP) + 'px';
      panel.style.maxHeight = Math.max(160, below) + 'px';
    }
  }

  function initDraggable() {
    const btn   = document.getElementById('a11y-btn');
    const panel = document.getElementById('a11y-panel');
    let isDragging = false;
    let moved = false;
    let suppressClick = false;
    let startX, startY, startRight, startBottom;

    // Restaura posição salva (limitada à janela atual)
    const saved = loadBtnPos();
    if (saved && isFinite(saved.bottom) && isFinite(saved.right)) {
      const right  = clamp(saved.right,  8, Math.max(8, viewW()  - btn.offsetWidth  - 8));
      const bottom = clamp(saved.bottom, 8, Math.max(8, viewH() - btn.offsetHeight - 8));
      btn.style.bottom = bottom + 'px';
      btn.style.right  = right  + 'px';
      btn.style.top    = 'auto';
      btn.style.left   = 'auto';
    }

    function getPos(e) {
      return e.touches ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
                       : { x: e.clientX, y: e.clientY };
    }

    function onStart(e) {
      // Ignora cliques nos botões internos do painel
      if (e.target !== btn && !btn.contains(e.target)) return;
      const { x, y } = getPos(e);
      startX = x;
      startY = y;
      const rect = btn.getBoundingClientRect();
      startRight  = viewW()  - rect.right;
      startBottom = viewH() - rect.bottom;
      isDragging = true;
      moved = false;
      btn.style.transition = 'none';
      e.preventDefault();
    }

    function onMove(e) {
      if (!isDragging) return;
      // Durante o arrasto por toque, a página não deve rolar junto
      if (e.touches && e.cancelable) e.preventDefault();
      const { x, y } = getPos(e);
      const dx = x - startX;
      const dy = y - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      if (!moved) return;

      const BW = btn.offsetWidth;
      const BH = btn.offsetHeight;
      const newRight  = clamp(startRight  - dx, 8, viewW()  - BW - 8);
      const newBottom = clamp(startBottom - dy, 8, viewH() - BH - 8);

      btn.style.right  = newRight  + 'px';
      btn.style.bottom = newBottom + 'px';
      btn.style.top    = 'auto';
      btn.style.left   = 'auto';

      // Reposiciona painel junto ao botão
      positionPanel();
    }

    function onEnd(e) {
      if (!isDragging) return;
      isDragging = false;
      btn.style.transition = '';

      if (moved) {
        saveBtnPos(
          parseFloat(btn.style.bottom),
          parseFloat(btn.style.right)
        );
        // Só o mouseup gera um click logo depois; no toque, o preventDefault
        // do touchend já impede. A flag expira caso o click não chegue
        // (ex.: botão solto fora do ícone).
        if (e.type === 'mouseup') {
          suppressClick = true;
          setTimeout(() => { suppressClick = false; }, 400);
        }
        e.preventDefault();
      } else if (e.type === 'touchend') {
        // O preventDefault do touchstart cancela o click sintético do navegador;
        // sem isso, tocar no ícone no celular não abria o painel.
        e.preventDefault();
        btn.click();
      }
      moved = false;
    }

    function onCancel() {
      if (!isDragging) return;
      isDragging = false;
      moved = false;
      btn.style.transition = '';
    }

    btn.addEventListener('mousedown',  onStart, { passive: false });
    btn.addEventListener('touchstart', onStart, { passive: false });
    on(document, 'mousemove',  onMove);
    on(document, 'touchmove',  onMove, { passive: false });
    on(document, 'mouseup',  onEnd);
    on(document, 'touchend', onEnd, { passive: false });
    on(document, 'touchcancel', onCancel);

    // Impede que o click gerado ao soltar o botão abra/feche o painel após arrastar
    btn.addEventListener('click', function (e) {
      if (suppressClick) { suppressClick = false; e.stopImmediatePropagation(); }
    }, true);
  }

  // ─── Atalho de teclado (Alt+A) ────────────────────────────────────────────
  function bindKeyShortcut() {
    on(document, 'keydown', function (e) {
      // e.code funciona com Caps Lock e no macOS (onde Alt+A gera "å")
      if (e.altKey && (e.code === 'KeyA' || e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        document.getElementById('a11y-btn').click();
      }
    });
  }

  // ─── Bind de todos os eventos ─────────────────────────────────────────────
  function bindEvents() {
    const btn   = document.getElementById('a11y-btn');
    const panel = document.getElementById('a11y-panel');
    const close = document.getElementById('aw-close');

    function openPanel()  { panel.classList.add('open');    btn.setAttribute('aria-expanded','true'); positionPanel(); }
    function closePanel() { panel.classList.remove('open'); btn.setAttribute('aria-expanded','false'); btn.focus(); }

    btn.addEventListener('click',   () => panel.classList.contains('open') ? closePanel() : openPanel());
    close.addEventListener('click', closePanel);
    on(window, 'resize', positionPanel);

    on(document, 'keydown', e => {
      if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
    });

    // Click fora fecha (sem roubar o foco quando o painel já está fechado)
    on(document, 'click', e => {
      if (!panel.classList.contains('open')) return;
      if (!panel.contains(e.target) && !btn.contains(e.target)) {
        panel.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    }, true);

    // Linhas de toggle
    Object.entries(ROW_KEY_MAP).forEach(([rowId, prefKey]) => {
      const el = document.getElementById(rowId);
      if (!el) return;
      el.addEventListener('click', () => togglePref(prefKey));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePref(prefKey); }
      });
    });

    // Tamanho da fonte
    document.getElementById('aw-font-inc').addEventListener('click', e => {
      e.stopPropagation();
      if (prefs.fontSize < 4) { prefs.fontSize++; savePrefs(); applyAll(); syncUI(); }
    });
    document.getElementById('aw-font-dec').addEventListener('click', e => {
      e.stopPropagation();
      if (prefs.fontSize > -2) { prefs.fontSize--; savePrefs(); applyAll(); syncUI(); }
    });

    // Chips de tema e de filtro: uma escolha por grupo
    document.querySelectorAll('.aw-preset').forEach(button => {
      button.addEventListener('click', () => togglePreset(button.dataset.preset));
    });
    document.querySelectorAll('.aw-chip:not(.aw-preset)').forEach(chip => {
      chip.addEventListener('click', () => {
        if (chip.dataset.rate) {
          prefs.ttsRate = Number(chip.dataset.rate);
        } else if (chip.dataset.family || chip.dataset.profile) {
          chooseTheme(chip.dataset.family, chip.dataset.profile);
        } else {
          prefs.invertColors = chip.dataset.cb === 'invert';
          prefs.colorBlind = prefs.invertColors ? 'none' : chip.dataset.cb;
        }
        savePrefs(); applyAll(); syncUI();
      });
      chip.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chip.click(); }
      });
    });

    // TTS
    document.getElementById('aw-tts-btn').addEventListener('click', speakSelection);
    document.getElementById('aw-page-btn').addEventListener('click', speakPage);
    document.getElementById('aw-map-btn').addEventListener('click', togglePageMap);
    initMagnifier();
    bindSelectionMemory();

    // Reset
    document.getElementById('aw-reset').addEventListener('click', resetAll);

    // Vídeos novos adicionados ao DOM
    if (window.MutationObserver) {
      videoObserver = new MutationObserver(() => applyPageContent());
      videoObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  // ─── Injeção na página ─────────────────────────────────────────────────────
  function injectStyle() {
    const s = document.createElement('style');
    s.id = STYLE_ID; s.textContent = BASE_CSS;
    document.head.appendChild(s);
  }

  function injectHTML() {
    const wrap = document.createElement('div');
    wrap.id = WIDGET_ID;
    wrap.innerHTML = panelHTML();
    // Fica como irmão do <body>: os filtros aplicados ao body não alteram as
    // cores do painel nem transformam o body em containing block do botão fixo.
    document.documentElement.appendChild(wrap);
  }

  // ─── Init ──────────────────────────────────────────────────────────────────
  function init() {
    if (document.getElementById(WIDGET_ID)) return;
    injectStyle();
    injectHTML();
    applyAll();
    syncUI();
    bindEvents();
    initReadingGuide();
    bindKeyShortcut();
    initDraggable();
    console.info('[AccessAbility Widget v2.3.4] pronto. Atalho: Alt+A | Arraste o botão para reposicionar.');
  }

  // Remove o widget e desfaz todos os efeitos na página. As preferências
  // continuam salvas e voltam no próximo init().
  function destroy() {
    globalListeners.forEach(([target, type, fn, opts]) => target.removeEventListener(type, fn, opts));
    globalListeners = [];
    if (videoObserver) { videoObserver.disconnect(); videoObserver = null; }
    stopSpeech();
    lastSelection = '';
    const root = document.getElementById(WIDGET_ID);
    if (root) root.remove();
    const style = document.getElementById(STYLE_ID);
    if (style) style.remove();
    if (document.body) {
      Object.values(CLASS_MAP).forEach(cls => document.body.classList.remove(cls));
      document.body.style.removeProperty('filter');
    }
    clearTheme();
    clearPageContent();
    document.documentElement.classList.remove('aw-pause-anim');
    if (document.body) document.body.classList.remove('aw-smart-invert');
    document.documentElement.style.fontSize = '';
  }

  // O pacote npm define __A11Y_WIDGET_MANUAL__ para que o app (ou o
  // componente React) decida quando montar. Pela tag <script>, monta sozinho.
  if (!window.__A11Y_WIDGET_MANUAL__) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  // ─── API pública ───────────────────────────────────────────────────────────
  function resetAll() {
    stopSpeech();
    prefs = Object.assign({}, defaults);
    savePrefs();
    if (document.body) { applyAll(); syncUI(); }
    updateTtsBtn();
  }

  // A API pode ser chamada antes do DOMContentLoaded: monta o widget se o
  // <body> já existe; senão só guarda as preferências, aplicadas no init.
  function ensureReady() {
    if (!document.getElementById(WIDGET_ID) && document.body) init();
    return !!document.getElementById(WIDGET_ID);
  }

  function setPanelOpen(open) {
    if (!ensureReady()) return;
    document.getElementById('a11y-panel').classList.toggle('open', open);
    document.getElementById('a11y-btn').setAttribute('aria-expanded', String(open));
    if (open) positionPanel();
  }

  window.A11yWidget = {
    __core:     true,
    version:    '2.3.4',
    init:       () => { ensureReady(); },
    destroy:    destroy,
    isMounted:  () => !!document.getElementById(WIDGET_ID),
    subscribe:  (fn) => {
      if (typeof fn !== 'function') return () => {};
      subscribers.push(fn);
      return () => { const i = subscribers.indexOf(fn); if (i !== -1) subscribers.splice(i, 1); };
    },
    getPrefs:   () => Object.assign({}, prefs),
    applyPrefs: (p) => {
      const clean = sanitizePrefs(p);
      Object.assign(prefs, clean);
      // Tema e os antigos modo escuro/alto contraste somariam dois efeitos.
      if (clean.theme && clean.theme !== 'default') { prefs.darkMode = false; prefs.highContrast = false; }
      savePrefs();
      if (ensureReady()) { applyAll(); syncUI(); }
    },
    reset:      () => { ensureReady(); resetAll(); },
    open:       () => setPanelOpen(true),
    close:      () => setPanelOpen(false),
    speak:      (text) => {
      if (!('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = document.documentElement.lang || 'pt-BR';
      window.speechSynthesis.speak(u);
    },
  };
  // Nome do projeto; window.A11yWidget continua valendo para quem já integrou.
  window.AccessAbilityWidget = window.A11yWidget;

})();
