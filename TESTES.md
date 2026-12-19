# Registro de testes

Cada execução do workflow [Testes](https://github.com/thaynabds/accessability-widget/actions/workflows/test.yml) na `main` acrescenta uma linha, com ou sem falha. O README mostra a mais recente. Os relatórios JUnit ficam no artefato `test-reports` da mesma execução.

- **Node:** `npm run test:ci` roda `test/*.test.mjs` (widget no jsdom, pacote, React, SSR, temas, leitura em voz, versão).
- **Navegador:** `npm run test:browser` roda `tests/widget.test.html` no Chrome headless com tela de celular e toque.
- **API Java:** `./mvnw -B test` na pasta `api`.

| Quando | Onde | Commit | Node | Navegador | API Java | Total | Falhas | Erros | Ignorados |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 3 de dezembro de 2026 | https://github.com/thaynabds/accessability-widget/actions/runs/47037011982 | `16ad2228a298ca2689839de2cdec5f2a1a26b225` | 72 | 25 | 13 | 110 | 0 | 0 | 0 |
| 19 de dezembro de 2026 | https://github.com/thaynabds/accessability-widget/actions/runs/50486760707 | `a2822619eb96b6ecb1c5ed3b76720629519eb206` | 75 | 25 | 13 | 113 | 0 | 0 | 0 |
<!-- rows:end -->

## Falhas nomeadas
