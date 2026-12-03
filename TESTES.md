# Registro de testes

Cada execução do workflow [Testes](https://github.com/thaynabds/accessability-widget/actions/workflows/test.yml) na `main` acrescenta uma linha, com ou sem falha. O README mostra a mais recente. Os relatórios JUnit ficam no artefato `test-reports` da mesma execução.

- **Node:** `npm run test:ci` roda `test/*.test.mjs` (widget no jsdom, pacote, React, SSR, temas, leitura em voz, versão).
- **Navegador:** `npm run test:browser` roda `tests/widget.test.html` no Chrome headless com tela de celular e toque.
- **API Java:** `./mvnw -B test` na pasta `api`.

| Quando | Onde | Commit | Node | Navegador | API Java | Total | Falhas | Erros | Ignorados |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
<!-- rows:end -->

## Falhas nomeadas
