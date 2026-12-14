<div align="center">
  <img src="public/assets/ara424-logo.png" width="410" alt="ARA 424">

  <h1>ARA 424 — Verificador de Consenso e Fatos</h1>
  <p><strong>Investigue alegações. Compare perspectivas. Examine as fontes.</strong></p>
  <p>
    <img src="https://img.shields.io/badge/status-MVP-58dbc1?style=flat-square" alt="MVP">
    <img src="https://img.shields.io/badge/Node.js-20%2B-78c98b?style=flat-square&logo=node.js&logoColor=white" alt="Node.js">
    <img src="https://img.shields.io/badge/licença-MIT-8797aa?style=flat-square" alt="Licença MIT">
  </p>
</div>

<div align="center">
  <img src="docs/demo.gif" alt="Demonstração animada do ARA 424" width="820">
</div>

O **ARA 424** organiza resultados de busca em perspectivas **a favor**, **contra** e **contexto**, mostrando as fontes originais e uma síntese visual. A interface deixa explícito quando está usando um exemplo demonstrativo ou resultados da web.

> A classificação dos resultados é heurística e pode falhar. O indicador de convergência não é probabilidade de verdade nem substitui revisão especializada. Sempre abra e leia as fontes.

## Prévia

<div align="center">
  <img src="docs/screenshots/dashboard.png" alt="Painel de análise do ARA 424" width="920">
  <br><sub>Painel principal com relatório demonstrativo e fontes abertas.</sub>
</div>

## O que já está no MVP

- Dashboard responsivo em português, com identidade visual própria e logo ARA 424.
- Relatório demonstrativo claramente marcado, com fontes institucionais de referência.
- Busca web opcional com Brave Search API, sem chave embutida no código.
- Separação heurística de resultados em apoio, contestação e contexto.
- Indicador transparente de convergência e contagem de perspectivas.
- Filtros por perspectiva, resumo copiável, link compartilhável e salvamento local.
- Avisos metodológicos para evitar tratar volume de resultados como consenso científico.

## Executar localmente

Requer Node.js 20 ou superior. Não há dependências npm de terceiros.

```bash
npm start
```

Abra `http://localhost:4240`. Sem configuração adicional, o painel mostra o exemplo demonstrativo. Para habilitar pesquisas atuais, defina `BRAVE_SEARCH_API_KEY` no ambiente antes de iniciar o servidor. O formato está em `.env.example`; o servidor não carrega arquivos `.env` automaticamente.

## Estrutura

```text
ara424/
├── index.html
├── server.js
├── src/
│   ├── app.js
│   └── styles.css
├── public/assets/ara424-logo.png
├── assets/grafico.svg        # Diagrama do fluxo de análise
├── tests/server.test.js      # Testes (node:test, sem dependências)
└── docs/
    ├── demo.gif
    └── screenshots/dashboard.png
```

## Arquitetura

![Diagrama do fluxo do ARA 424](assets/grafico.svg)

## Testes

```bash
npm test
```

Os testes (`node:test`, sem dependências) sobem o servidor numa porta livre e verificam o painel, o `GET /api/health`, a rejeição de alegação curta, o retorno honesto `503` sem chave Brave e o `404` de rota inexistente. O CI (GitHub Actions, ubuntu-24.04) roda `node --check`, os testes e um smoke do servidor na porta 4240.

## Como a análise funciona

1. A pesquisa consulta o mecanismo configurado e retorna títulos, resumos e links.
2. Regras simples avaliam sinais linguísticos no título/resumo para classificar a perspectiva. Ambiguidades ficam em contexto.
3. O painel resume a distribuição observada entre os resultados encontrados e sinaliza a limitação desse método.
4. O usuário verifica o texto completo, a metodologia, a data e a independência das fontes originais.

## Limitações

O MVP **não** faz leitura integral de páginas, avaliação por especialistas, deduplicação avançada, nem estima consenso acadêmico por contagem. Resultados de busca refletem indexação e podem omitir perspectivas relevantes.

## Privacidade e segurança

A chave do mecanismo é lida exclusivamente pelo servidor a partir do ambiente. Alegações consultadas em modo web são enviadas ao Brave Search. Investigações salvas e pesquisas recentes não são enviadas a uma conta: os salvamentos ficam no `localStorage` do navegador.

## Créditos

Desenvolvido por [@allyxzs](https://github.com/allyxzs) · Projeto ARA 424.

## Licença

MIT — consulte [`LICENSE`](LICENSE).
