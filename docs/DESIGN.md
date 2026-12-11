# Princípios de design

Este documento regista as decisões visuais da interface (design "liquid glass") para que alterações futuras mantenham a coerência. Descreve o estado atual do CSS; quando uma alteração precisar de se afastar destes princípios, atualizar este documento na mesma alteração.

## Onde vivem os estilos

| Camada     | Ficheiro                                  | Papel                                                                       |
| ---------- | ----------------------------------------- | --------------------------------------------------------------------------- |
| Base       | `src/app/globals.css`                     | Variáveis de cor e tipografia, estrutura e impressão.                       |
| Intermédia | `src/app/fidelity.css`                    | Ajustes de layout herdados do redesign anterior.                            |
| Final      | `src/app/liquid-glass.css`                | Aparência atual, quase toda dentro de `@media screen`; ganha às anteriores. |
| Listas     | `src/app/(workspace)/portfolio-lists.css` | Tabelas e linhas de posições e transações.                                  |

- Antes de acrescentar uma regra, procurar a mesma classe nas três camadas. Corrigir a regra que causa o problema em vez de empilhar overrides.
- Usar as variáveis de `globals.css` (`--accent`, `--ink`, `--muted`, `--line`, `--green`, `--red`, `--surface`, `--glass-*`, …). Não introduzir cores soltas; uma cor nova é uma variável nova com valor claro e escuro (`light-dark()`).

## Menos texto, mais forma

- Mostrar primeiro o número ou o estado; o texto explicativo é secundário.
- Ações frequentes e universalmente reconhecíveis (atualizar, voltar, fechar, menu) usam botão só com ícone, sempre com `aria-label` e `title` em português.
- Ações raras, destrutivas ou ambíguas (apagar, restaurar cópia, importar) mantêm texto visível.
- Texto que só serve leitores de ecrã fica em `visually-hidden`; texto que só serve o relatório impresso fica em `print-only`. Nunca apagar informação necessária ao relatório só por ser redundante no ecrã.
- Explicações longas (como ler os ganhos, fórmulas) ficam recolhidas em `<details>`, não no fluxo principal.
- Escrever frases curtas, sem marketing nem repetições do título da página.

## Tipografia

- Uma família de texto (`--font`, Inter). A monoespaçada (`--font-data`) fica reservada a fórmulas (`.formula`).
- Valores numéricos usam `font-variant-numeric: tabular-nums`, para alinharem em colunas e não "saltarem" ao atualizar.
- Escala em uso: 11–13px para rótulos e metadados, 15–16px para texto corrente, 26–30px para valores de destaque. Evitar tamanhos intermédios novos.
- Valores monetários e percentagens não partem a meio: número e moeda ficam juntos (`white-space: nowrap`), e os milhares são sempre agrupados (`useGrouping: "always"` em `format-values.ts`).

## Espaçamento e ritmo

- Usar múltiplos de 2px, preferindo 4, 6, 8, 10, 12, 14 e 16px. Os mais comuns entre elementos são 8–12px (`gap`) e 14–16px entre blocos de um cartão.
- Cada espaço deve ter um único dono: ou o `gap` do contentor, ou a margem/padding de um dos blocos, nunca ambos somados.
- Dentro de um cartão, o espaço que separa grupos é maior do que o espaço dentro de um grupo (ex.: o retorno fica mais perto do seu rótulo do que do seletor de período).
- Ícone + rótulo: o ícone fica junto do texto (`gap` de ~6px, `justify-content: flex-start`), nunca empurrado para a extremidade.

## Forma e superfícies

- Raios: `999px` para pílulas e segmentos, `50%` para botões redondos de ícone, 10–12px para controlos e linhas, 16–18px para cartões e painéis.
- O efeito de vidro (`--glass-blur`) aplica-se a superfícies flutuantes (barra, menus, diálogos). Respeitar `prefers-reduced-transparency`, que o substitui por fundo sólido.
- Sombras discretas e só nas superfícies elevadas; o conteúdo dos cartões não leva sombras próprias.

## Cor e significado

- `--accent` (verde) identifica a marca e a ação principal.
- `--green` e `--red` significam apenas ganho e perda; não usar vermelho para decoração nem verde para estados neutros.
- Nunca depender só da cor: valores com sinal mostram `+`/`−`, e estados têm texto ou ícone.
- Cotação ausente mostra-se como ausente (traço ou aviso), nunca como `0` nem com a cor de ganho/perda.
- Garantir contraste suficiente nos dois temas (claro e escuro) e verificar ambos.

## Responsividade e toque

- Pontos de quebra: `≤ 400px`, `≤ 800px` (telemóvel), `≤ 1100px` e `≥ 801px` (desktop). Não criar breakpoints novos sem necessidade.
- Alvos de toque com pelo menos 44px no telemóvel (40px no desktop).
- No telemóvel, tabelas passam a linhas de duas linhas (identificação e valor principal em cima, detalhe e ganho em baixo) em vez de deslocamento horizontal.
- Nenhuma página pode ter deslocamento horizontal a 360px nem a 390px.
- Verificar sempre a 390px e a 1440px; em alterações de layout, também 360px e 1024px.

## Movimento

- Animações curtas e funcionais (ex.: o ícone de atualizar roda enquanto carrega).
- A mensagem de espera de `loading.tsx` (`.route-loading`) só aparece após um atraso de 250ms, para navegações rápidas não a mostrarem; fica oculta na impressão (`no-print`).
- Tudo o que anima tem alternativa em `prefers-reduced-motion: reduce`.

## Impressão

- O relatório usa os mesmos valores do ecrã. Controlos interativos levam `no-print`; contexto necessário ao papel (período, origem das cotações) leva `print-only`.
- Ao mudar métricas, tabelas ou ícones, verificar a impressão (`emulateMedia({ media: "print" })` nos E2E ou pré-visualização do navegador).

## Lista de verificação para alterações visuais

1. A alteração usa variáveis e valores da escala acima?
2. Há algum espaço somado em dois sítios ou alguma regra a anular outra noutra camada?
3. Os botões só com ícone têm `aria-label` e `title`?
4. Funciona a 360/390px e a 1440px, nos temas claro e escuro, sem deslocamento horizontal?
5. O relatório impresso continua completo?
