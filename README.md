# Rendimentos

Gestão de carteiras em **Next.js + React + TypeScript**, preparada para **Vercel**. Interface em português com linguagem visual inspirada no MetroLiveTime: tons neutros, contornos finos, tipografia monoespaçada nos títulos e valores, e destaque para o valor da carteira. Dados de mercado obtidos no servidor.

## Executar

Usar **Node.js 26 LTS** e npm. O ficheiro `.nvmrc` seleciona essa versão.

O comando `npm run typecheck` usa o compilador TypeScript 7.0.2 (`tsc`),
instalado pelo alias `@typescript/native`. O alias `typescript` fornece
`@typescript/typescript6` 6.0.2 para as ferramentas que precisam da API
JavaScript, incluindo o ESLint. Nesta configuração, o Next.js também resolve
esse pacote de compatibilidade durante o build e usa TypeScript 6.0.3 (`tsc6`).
A verificação separada com TypeScript 7 continua obrigatória na CI.
Esta [instalação lado a lado](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0)
evita conflitos entre os executáveis e mantém todas as regras do ESLint.

```bash
npm ci
npm run dev
```

Abrir http://localhost:3000. Para produção local:

```bash
npm run build
npm start
```

O modo local não requer chaves nem variáveis de ambiente. A conta opcional usa Supabase Auth e Postgres; consultar a configuração abaixo.

## Formatação do código

O projeto usa Prettier com configuração partilhada em `config/prettier.config.json` e versão fixada no lockfile. No editor, selecionar o Prettier local como formatador para respeitar as mesmas regras. As instruções e os exemplos de legibilidade estão em `AGENTS.md`.

Indicar explicitamente os ficheiros a formatar ou verificar:

```bash
npm run format -- src/components/icon.tsx
npm run format:check -- src/components/icon.tsx
```

Substituir o caminho ilustrativo pelos ficheiros do pedido. A configuração não reformata automaticamente o código existente. A reorganização e a formatação global ficam dependentes de um pedido explícito; não são necessárias para adotar as regras em novas alterações.

## Funcionalidades

- Várias carteiras, com moeda EUR, USD ou GBP por carteira.
- Compras e vendas manuais, histórico de transações e remoção com validação da posição disponível.
- Custo FIFO por lotes, ganhos realizados/não realizados, valor das posições, ROI sobre todas as compras e rentabilidade das posições abertas.
- Preços e histórico Yahoo Finance no servidor, com cache de cinco minutos e indicação de timestamp/indisponibilidade.
- Gráfico interativo com toggle «Posições atuais» (predefinição) / «Desempenho da carteira», percentagem atual, consulta por rato, toque ou teclado (setas, Home e End). O histórico pode diferir da cotação atual.
- Tabela de posições abertas e fechadas, pesquisa e alocação por valor de mercado.
- Gráfico circular de distribuição dos ETFs exclusivamente por continente, ponderado pelo valor atual, com cobertura, fonte e data da composição. Composição completa da iShares e alternativa justETF, carregadas em separado dos preços; ativos sem dados permanecem «Sem classificação».
- Importação/exportação de CSV compatível com a aplicação anterior.
- Persistência local no navegador ou, opcionalmente, na conta Supabase, com cópia de segurança/restauro em JSON.
- Registo, início/fim de sessão e recuperação de acesso por email. Cópia explícita das carteiras locais para a conta, sem substituição das remotas.
- Posições com filtros de abertas (predefinição), fechadas e todas; pesquisa combinada e ordenação por valor atual, rentabilidade ou ativo (nos cabeçalhos da tabela no computador e no menu de ordenação no telemóvel). Detalhes por posição com ganho realizado e data da cotação, e cartões em telemóvel. Nas posições fechadas, o resultado em destaque é o ganho realizado. A tabela tem um período predefinido próprio nas Definições e independente do gráfico; os botões da tabela alteram apenas a vista atual. Nos períodos definidos, a rentabilidade e o ganho das posições abertas usam o custo FIFO dos lotes ainda detidos, avaliados ao fecho anterior ao início do intervalo ou ao preço de compra se adquiridos durante o intervalo, enquanto as fechadas mantêm o valor realizado. 1D compara com o fecho diário anterior e pode mostrar uma variação próxima de zero ao fim de semana, pois não usa o ganho diário da cotação atual.
- Transações com filtros de todas, compras e vendas; ordenação por data (mais recentes primeiro), ativo ou total. Quantidade e preço agrupados, ganhos identificados por operação e detalhes com remoção; a nota «Como ler os ganhos» explica os dois tipos de ganho. No telemóvel, cada linha mostra o ativo e o total, e por baixo a data com a operação e o ganho; a quantidade e o preço por unidade ficam nos detalhes. Datas em português. Os valores apresentados agrupam sempre os milhares (7 775,00 US$); o CSV, as exportações e as cópias de segurança não são afetados.
- Relatório por impressão: «Relatório PDF» → «Guardar como PDF» no navegador. As listas de posições e transações respeitam os filtros e as pesquisas atuais, identificam-nos no relatório e incluem os detalhes mesmo quando recolhidos no ecrã. As ações de remoção ficam ocultas na impressão. No ecrã, a moeda fica no seletor de carteira e a fonte das cotações num indicador de relógio com «Yahoo Finance» (só o relógio no telemóvel), com o aviso de atraso no `title` e para leitores de ecrã; o relatório mantém a moeda, o aviso de atraso, o período do gráfico e a nota «Como ler os ganhos» em texto.
- Layout responsivo baseado nos mockups desktop/mobile: visão geral compacta, resumos por vista e notas com fórmulas e secções expansíveis. No telemóvel, um botão de filtros e ordenação fica junto da pesquisa (a transações junta-se um botão de exportação CSV) e eliminar carteira fica no menu secundário, enquanto o botão de atualizar preços fica sempre visível ao lado do seletor de carteira. Os detalhes das listas abrem pelas reticências ou pelo cartão. As compras/vendas e moedas usam escolhas segmentadas; a nova transação mostra o total através dos cálculos partilhados.
- Seletor «Tema» com Sistema, Claro e Escuro (no ecrã de entrada e nas Definições), com preferência guardada neste navegador. Até à primeira escolha, acompanha o tema do sistema. A impressão mantém o tema claro. No ecrã, a moeda fica no seletor de carteira e a fonte das cotações num indicador «Yahoo Finance» (cotações sujeitas a atraso); o relatório mantém a moeda, o aviso de atraso e o período do gráfico em texto.
- Sidebar recolhível e ajustável no desktop por arrasto ou pelas setas, Home e End ao focar a borda direita. No telemóvel, uma barra inferior fixa dá acesso à visão geral, posições, transações e conta; o menu lateral mantém carteiras, notas e acesso à sessão. O seletor de carteira no conteúdo mostra o nome e a moeda e permite trocar de carteira sem abrir o menu; nas páginas de carteira a barra superior mostra só a marca. A barra respeita a área segura do dispositivo e fica oculta na impressão.
- Renomeação de carteiras pelo botão direito, Shift+F10 ou botão de edição, preservando transações e moeda. A largura e abertura da sidebar mantêm-se durante a sessão da página.

Ao abrir a aplicação sem sessão, escolhe «Iniciar sessão», «Criar conta» ou «Continuar sem sessão». O dashboard só abre depois dessa escolha ou da recuperação de uma sessão válida. A escolha local mantém-se ao recarregar a mesma aba (se o navegador permitir `sessionStorage`); uma nova aba apresenta novamente a entrada. Uma sessão de conta válida abre automaticamente a conta ao recarregar. Terminar sessão regressa ao ecrã de escolha. A entrada fica em `/`; um link aberto antes de escolher (por exemplo `/carteira/<id>/posicoes`) passa por `/` e volta a abrir depois da escolha. Com a escolha feita, `/` segue para a última carteira aberta em `/carteira/<id>/geral`. No modo local sem sessão, a sidebar permite iniciar sessão ou criar conta. Com sessão iniciada, «Definições da conta» abre a página `/definicoes` (o endereço antigo `/conta` redireciona para lá), onde podes consultar o email, alternar entre modo local e conta e terminar sessão. A sidebar também permite «Sair da conta» diretamente, mesmo com o modo local ativo. A página de conta inclui a aparência, exportação de backup JSON e, no modo conta, recarga e cópia explícita das carteiras locais. Os formulários abrem a toda a altura em ecrãs pequenos; posições e transações usam cartões com detalhes expansíveis.

A aplicação inicia vazia. «Criar carteira de exemplo» cria uma carteira USD com transações fictícias, mas procura preços reais; não apresenta cotações simuladas.

## Dados e privacidade

Podes continuar sem sessão: as carteiras desse modo são guardadas em `localStorage`. Limpar os dados do navegador remove-as; exportar uma cópia JSON regularmente. A última carteira aberta é lembrada em `rendimentos.last-portfolio.v1`, separadamente por modo local e conta; guarda apenas o identificador interno da carteira. Na conta, a base de dados Supabase é a fonte de verdade e permite abrir as carteiras noutros dispositivos. Os modos local e conta são separados, incluindo ao sair ou trocar de utilizador; não há sincronização implícita nem fallback de uma gravação remota falhada para o navegador.

A importação CSV acrescenta transações à carteira selecionada; importar o mesmo ficheiro duas vezes duplica as transações. O restauro JSON substitui as carteiras do modo ativo após confirmação. Na conta, o lote inteiro é atómico: se houver conflito numa revisão, nenhuma alteração é aplicada. O aviso pede para recarregar os dados antes de repetir; uma falha de rede pode ter ocorrido depois do commit, pelo que deves recarregar e verificar antes de repetir uma importação CSV.

«Copiar carteiras locais para a conta» pede confirmação, valida os dados e acrescenta cópias sem substituir carteiras remotas. Um recibo por utilizador e SHA256 do snapshot impede duplicar uma cópia idêntica, mesmo após perda da resposta ou noutro dispositivo. Os dados locais são sempre mantidos. Alterar as carteiras locais produz outro snapshot: confirmar uma nova cópia importa novamente o conjunto completo. Não é uma sincronização incremental.

Os tickers e a primeira data da carteira são enviados ao endpoint de mercado e ao Yahoo Finance. Para a composição geográfica, o servidor pesquisa também o símbolo público do ETF no justETF e consulta catálogos e ficheiros públicos da iShares; nenhuma quantidade, preço de compra ou carteira é enviada a essas fontes. Quantidades, preços de compra e nomes das carteiras ficam no navegador no modo local; no modo conta são enviados apenas à API privada da aplicação e ao projeto Supabase configurado, com autenticação. A cache do servidor contém apenas dados públicos de mercado. O armazenamento local não é cifrado e é partilhado pelos separadores da mesma origem; uma gravação deteta alterações feitas noutro separador, carrega a versão mais recente e pede para repetir a operação.

## CSV

| Coluna     | Obrigatória | Descrição                                                                                                         |
| ---------- | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `date`     | Sim         | Data ISO `YYYY-MM-DD`, entre 2000-01-01 e hoje                                                                    |
| `ticker`   | Sim         | Símbolo Yahoo Finance, por exemplo `SXR8.DE` ou `AAPL`                                                            |
| `name`     | Não         | Nome do ativo                                                                                                     |
| `pricebuy` | Sim         | Preço por unidade estritamente positivo (por exemplo, `0,00001`) na moeda da carteira; nas vendas, preço de venda |
| `shares`   | Sim         | Quantidade positiva, até 8 casas decimais                                                                         |
| `type`     | Não         | `buy` ou `sell`; vazio/omitido assume `buy`                                                                       |

```csv
date,ticker,name,pricebuy,shares,type
2024-01-10,SXR8.DE,iShares Core S&P 500,60,5,buy
2024-11-01,SXR8.DE,iShares Core S&P 500,75,2,sell
```

Aceita separador de colunas vírgula ou ponto e vírgula, UTF-8 com BOM, aspas escapadas, nomes com vírgulas e decimais com ponto ou vírgula. Em ficheiros separados por vírgulas, colocar decimais com vírgula entre aspas (`"60,50"`). Os exemplos antigos com linhas/colunas vazias iniciais continuam aceites.

- [Modelo](public/modelo_site_ativos.csv) e [exemplo anterior](public/sample_combo.csv).
- Os ficheiros na raiz são mantidos por compatibilidade; atualizar também as cópias em `public/`.
- Antes de guardar, a revisão CSV mostra a carteira de destino e uma tabela editável, paginada a 25 linhas. É possível corrigir campos e desmarcar transações; cancelar não altera a carteira nem consulta o mercado. Erros estruturais (como cabeçalhos inválidos ou aspas por fechar) impedem abrir a revisão.
- Possíveis duplicados são assinalados por data, ticker, operação, quantidade e preço normalizados, ignorando nome e ID. São detetados na carteira e entre as linhas selecionadas do ficheiro; não são removidos automaticamente. Importá-los exige confirmação explícita.
- Importação atómica: se uma transação for inválida ou criar uma venda excessiva na carteira resultante, nenhuma é adicionada.
- Ordens são ordenadas por data; no mesmo dia, mantém-se a ordem de registo/linhas.
- Limites: 30 carteiras, 20 tickers e 5000 transações por carteira; CSV até 2 MB e backups JSON até 10 MB.
- O exemplo anterior mistura USD e EUR. Pode ser importado, mas as cotações incompatíveis impedem os totais. Separar os ativos por carteiras da respetiva moeda.

## Cálculos e limites financeiros

Cada compra cria um lote FIFO. As vendas consomem primeiro as unidades dos lotes mais antigos e realizam `receita da venda − custo FIFO das unidades vendidas`. O custo médio FIFO apresentado é o custo dos lotes restantes dividido pelas unidades abertas. Vendas superiores à posição são rejeitadas; no mesmo dia preserva-se a ordem de registo. Após fecho total, uma nova compra inicia novos lotes.

`Ganho total = ganho realizado + ganho não realizado`.

`Rentabilidade total (ROI) = ganho total ÷ total de todas as compras × 100`.

Este ROI do resumo não é anualizado, TWR ou XIRR. O gráfico usa TWR para a rentabilidade do período.

`Rentabilidade das posições abertas = ganho não realizado ÷ custo FIFO dos lotes abertos × 100`.

As posições apresentam também a percentagem não realizada sobre o custo FIFO aberto e a percentagem realizada sobre o custo FIFO vendido. Nas transações, cada compra mostra o ganho total desse lote: o realizado nas unidades vendidas mais o não realizado das unidades restantes, com percentagem sobre o custo original da compra. Um lote totalmente vendido mantém o seu ganho realizado e aparece como «Lote fechado». Cada venda mostra `receita − custo FIFO consumido` e a percentagem sobre esse custo, mesmo sem cotação atual. Os ganhos das vendas já estão incluídos nos ganhos das compras: são duas vistas do mesmo resultado, que não devem ser somadas. A soma dos ganhos de todas as compras corresponde ao ganho total da carteira. Sem cotação compatível, o ganho de uma compra com unidades abertas fica indisponível; compras totalmente vendidas não exigem cotação. Os preços das transações devem ser superiores a zero; uma cotação de mercado igual a zero continua válida. Nenhum destes ganhos inclui comissões ou impostos.

O toggle muda a série, a percentagem em destaque e os valores consultados no gráfico. «Desempenho da carteira» encadeia os retornos dos períodos sem o efeito do momento das compras e vendas; «Posições atuais» mostra o ganho não realizado desde o início do período (ou desde a compra, se mais recente). Em «Máximo», «Desempenho da carteira» mostra o desempenho desde a primeira compra. A convenção assume compras no início do dia e vendas no fim do dia, ambas ao preço da ordem. Para um dia com fluxos, o fator é `(valor no fecho + vendas do dia) ÷ (valor no fecho anterior + compras do dia)`. A diferença entre o preço da ordem e o fecho conta no próprio dia. Como as transações não têm hora, vender 10 unidades a 100 e recomprar 10 a 100 num dia cujo fecho sobe para 110 resulta em 5% nesse dia; não é possível identificar a sequência intradiária das execuções.

Os fatores diários são multiplicados. Intervalos sem unidades detidas têm fator 1 (neutros); sem qualquer ordem, a série é indisponível. Uma base zero com unidades, ou uma cotação ausente/incompatível numa âncora de transação, torna o retorno indisponível a partir daí. Em períodos com fechos diários (5D, 1M, 6M, YTD, 1A e «Máximo»), uma avaliação com cotações compatíveis em que a carteira ainda detém unidades e vale zero fixa −100% permanente: o índice não recupera, mesmo com novas compras ou cotações posteriores. Uma data com fecho zero num ativo pode produzir este resultado mesmo sem um fecho explícito para os restantes ativos, se a carteira avaliada nesse dia valer zero. Se o retorno estava indisponível por um fator anterior desconhecido, passa a −100% a partir dessa avaliação zero, pois os fatores posteriores continuam multiplicados por zero. No ponto final «Atual», prevalece a cotação atual; um fecho histórico zero na própria data final não força −100% quando a cotação atual é positiva. Uma cotação ausente num ponto sem transações cria apenas uma lacuna nesse ponto e não é tratada como zero. Esta regra de fecho diário não se aplica às observações intradiárias de 1D. O TWR do gráfico não é anualizado nem XIRR e difere da Rentabilidade total do resumo, que mede o ganho sobre todas as compras. 1D abrange o dia UTC atual face ao último fecho anterior; 5D abrange cinco dias de calendário, incluindo o atual. Em 1D, todas as transações do dia aplicam-se a todas as observações desse dia pela ordem de registo; a série não identifica o momento exato das execuções. Usamos observações Yahoo de cinco minutos da sessão regular, com timestamps e horas em UTC. O destaque corresponde à última observação da série, que pode ter atraso face à cotação atual do dashboard. Sem dados intradiários do dia, mostramos indisponibilidade, incluindo em fins de semana; não substituímos a série por fechos diários ou por uma reta desde a meia-noite. YTD começa em 1 de janeiro do ano atual. Os meses usam datas UTC e o último dia válido do mês de destino. «Posições atuais» mantém o retorno simples das posições que estavam abertas em cada data, incluindo ativos que tenham sido vendidos posteriormente. Os pontos anteriores mostram as posições detidas nessa data, incluindo ativos vendidos depois. Sem posições abertas ou com custo aberto zero, esta percentagem é indisponível, não zero. Vendas podem alterar a rentabilidade das posições abertas mesmo sem alteração dos preços de mercado.

A adoção de FIFO substitui o custo médio móvel das versões anteriores e recalcula ganhos realizados/não realizados e custo das posições. O ganho total e o ROI sobre todas as compras mantêm-se para as mesmas ordens e cotações. Não há migração do JSON/localStorage ou do CSV: estes formatos guardam as transações originais, não os resultados derivados.

Em «Máximo», o TWR é calculado desde a primeira compra e depende do histórico disponível. O gráfico usa observações intradiárias em 1D e fechos diários em 5D e 1M; nos restantes períodos, amostra o último dia de negociação de cada semana disponível nos históricos dos ativos da carteira. As datas diárias de mercado são normalizadas no fuso da respetiva bolsa. Em 1D, alinhamos os ativos pela última observação intradiária anterior ou igual ao instante avaliado, sem recorrer ao fecho diário ou à cotação atual para preencher dados em falta. Nunca seleciona preços futuros; sem preços anteriores, deixa uma lacuna. Falhas curtas, incluindo barras omitidas, usam a última cotação intradiária válida por até 15 minutos desde a observação original. Esses valores são identificados como estimados na seleção e no destaque. Observações nulas não renovam esse prazo. Após 15 minutos, ou sem qualquer preço válido anterior no dia, a série fica interrompida. Esta regra também se aplica quando as bolsas têm horários diferentes: não prolongamos automaticamente o preço após o fecho de uma delas. A grelha de cinco minutos entre a primeira e a última observação impede ligar falhas longas através de uma reta.

Nos outros períodos, a base das posições existentes é o valor no dia anterior ao início, usando apenas preços já disponíveis nessa data. Ordens na data inicial pertencem ao período. Se a carteira começar depois do início solicitado, o intervalo efetivo começa na primeira transação.

`TWR = ∏ ((V_d + vendas_d) ÷ (V_{d−1} + compras_d)) − 1`, encadeado entre dias com transações.

Para posições abertas, os lotes FIFO ainda detidos são avaliados desde o preço inicial (lotes anteriores ao intervalo) ou desde o seu preço de aquisição (novas compras). O retorno é o ganho dessas unidades dividido pela respetiva base. Lotes vendidos são excluídos dessa métrica; vendas podem mudar a composição e a percentagem. Uma cotação zero com custo positivo representa −100%.

Sem capital inicial nem compras no intervalo, o retorno do período é indisponível. Se faltar um preço inicial necessário, a métrica fica indisponível: nunca se usa custo de compra ou um preço futuro como substituto. No modo aberto só é exigido o preço inicial dos lotes antigos ainda detidos. Um preço zero é válido; uma base nula ou zero não permite calcular a percentagem.

A série, o hover e o valor em destaque usam a mesma base do período. O ponto final «Atual» usa a cotação atual; os outros pontos usam fechos históricos. «Posições atuais» é um retorno simples; lotes detidos antes do período usam o fecho anterior ao início, e compras no período usam o preço de aquisição. Lotes vendidos são excluídos dessa métrica.

Esta versão não faz conversão cambial. Todos os preços de transação de uma carteira devem ser introduzidos na moeda escolhida. Uma cotação aberta noutra moeda ou ausente impede valor, ganho não realizado e ROI globais; os custos e ganhos já realizados continuam disponíveis. Carteiras totalmente fechadas dispensam cotações. Zero é um preço válido, distinto de indisponibilidade.

Sem comissões, impostos, dividendos ou ajustes automáticos das quantidades por splits. O histórico Yahoo pode ser ajustado por splits; adaptar também as transações nesses casos. O ROI não é anualizado, TWR ou XIRR.

`yahoo-finance2` é uma integração não oficial e pode sofrer bloqueios, rate limits e atrasos. Falhas não são substituídas por preços fictícios. O cache de cinco minutos pode fazer com que «Atualizar preços» devolva o mesmo valor nesse intervalo.

## Distribuição geográfica

O gráfico soma `valor atual da posição × peso do país no ETF` e agrupa esses valores por continente, usando apenas posições abertas e as mesmas cotações e regras de moeda do dashboard. A interface e a impressão mostram apenas continentes e «Sem classificação», sem lista ou seletor de países. O agrupamento é local e não acrescenta pedidos externos. Sem uma cotação necessária, não apresenta percentagens parciais como se fossem a carteira completa. Um preço zero continua válido.

As cotações e o histórico usam `/api/market`; a composição usa `/api/geography`, que recebe apenas tickers. Os pedidos são independentes: métricas e posições não esperam pelos ficheiros geográficos. A geografia só é pedida na visão geral, para posições abertas; posições fechadas não entram nesse pedido. Durante a obtenção inicial, o gráfico mostra carregamento em vez de uma falsa cobertura de 0%.

Na sessão da página, composições públicas são reutilizadas por ticker durante 24 horas e indisponibilidades durante cinco minutos. Mudar de aba ou carteira e atualizar preços não repete consultas ainda válidas. Pedidos geográficos em curso podem terminar em segundo plano e alimentar essa cache, sem substituir dados de outra carteira. No servidor, consultas simultâneas do mesmo ticker ou catálogo partilham o mesmo trabalho. O navegador recebe apenas países agregados, fontes e datas; os ficheiros completos são processados no servidor.

A fonte preferencial é a composição completa da iShares, descarregada diretamente da gestora. Para ETFs europeus, o justETF identifica um único ISIN e confirma o ticker na bolsa; esse ISIN é associado ao produto no catálogo oficial da iShares. São reconhecidos os sufixos Yahoo `.DE` (Xetra), `.AS` (Amesterdão), `.L` (Londres), `.PA` (Paris), `.MI` (Milão) e `.SW` (Suíça). Para tickers americanos sem sufixo, a associação é feita diretamente pelo ticker exato no catálogo oficial americano. Não há procura por semelhança de nomes nem dedução pela moeda, bolsa ou domicílio do ETF.

Nos ficheiros iShares, os valores de mercado são reportados na moeda base do fundo. A aplicação verifica os pesos publicados contra o denominador comum (soma dos valores de todas as posições) antes de agregar os ativos por país. Esta verificação evita acumular o arredondamento dos pesos publicados a duas casas decimais e rejeita subconjuntos materialmente incompletos ou valores inconsistentes. A tolerância por posição é de 0,01 pontos percentuais. Não há conversão cambial de carteiras nem uso do preço de compra neste cálculo.

Apenas ações e obrigações com localização e continente reconhecidos são classificadas. O mapa local segue o Unicode CLDR 49, com América do Norte a incluir América Central e Caraíbas, América do Sul separada e Antártida própria. Mantém uma convenção única para localizações transcontinentais (por exemplo, Rússia na Europa e Turquia, Chipre e Cazaquistão na Ásia); os dados e a licença estão identificados em `THIRD_PARTY_NOTICES.md`. Caixa, derivados, fundos subjacentes não analisados e localizações ausentes permanecem sem classificação. Swaps, pesos negativos e exposições incompatíveis com um círculo limitado a 100% impedem o uso desse ficheiro. A localização publicada pela gestora representa a classificação do ativo, não os países onde a empresa obtém receitas. A data, a fonte e o número de posições do ficheiro são apresentados no gráfico e na impressão.

Se não houver composição direta utilizável, os ETFs europeus conservam a alternativa do justETF, com os países e «Outros países» publicados na tabela inicial. Essa alternativa não desagrega o grupo «Outros países»: sem continente identificável, esse peso passa a «Sem classificação» e reduz a cobertura continental. A cobertura exclui todas as parcelas sem classificação; as percentagens usam sempre o valor total da carteira. Ativos não cobertos, pesquisas ambíguas e falhas das fontes permanecem sem classificação. O suporte direto de outras gestoras e a análise recursiva de fundos dentro de fundos ainda não estão implementados.

Estas integrações públicas não oficiais não precisam de chave de API. Os catálogos e as composições válidas têm cache diário. Há uma cache pública adicional de cinco minutos para os resultados geográficos, incluindo indisponibilidade, para evitar repetir downloads que falharam. O resultado de mercado mantém cache de cinco minutos. Cada fonte tem timeout (dez segundos na composição, oito no catálogo) e limite de resposta; os ficheiros iShares são limitados a 8 MB durante a leitura. Uma consulta europeia usa até três pedidos justETF, um catálogo iShares partilhado e um ficheiro de posições; a americana usa o catálogo e o ficheiro. As fontes podem mudar ou bloquear pedidos. Uma falha geográfica não impede cotações Yahoo, nem altera CSV, backups ou persistência.

## Deploy na Vercel

1. Publicar a branch no fornecedor Git e importar o repositório em **Vercel → Add New → Project**.
2. Selecionar a conta/equipa e o projeto pretendidos. Framework: **Next.js**; Root Directory: raiz do repositório.
3. Usar **Node.js 26.x**, Install Command `npm ci` e Build Command `npm run build`. Manter Output Directory automático.
4. Para modo local não são necessárias variáveis nem base de dados. Para ativar contas, seguir a configuração Supabase abaixo e definir as duas variáveis públicas em cada ambiente Vercel antes do build. O endpoint `/api/market` usa Node.js no servidor; não configurar como exportação estática.
5. Publicar primeiro um preview e verificar os fluxos nesse ambiente. Para produção, preferir o build de produção pela integração Git, sujeito a preflight e Deployment Checks. Antes de promover um deployment já construído ou fazer rollback, executar o preflight com configuração do destino, conforme [.github/CODE_QUALITY.md](.github/CODE_QUALITY.md#publicação-e-rollback).

O Next.js tem suporte nativo na [Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs). Não é preciso `vercel.json` para os defaults desta aplicação. A integração Git constrói cada push; os Deployment Checks da Vercel devem bloquear a atribuição dos domínios de produção até passarem `Quality, tests and build`, `SQL migrations and isolation`, `Dependency audit`, `CodeQL JavaScript/TypeScript` e `SonarCloud Code Analysis`. O primeiro agrega qualidade e as três suites E2E. Não usar Force Promote para contornar falhas. O registo da configuração e o procedimento de release estão em [.github/CODE_QUALITY.md](.github/CODE_QUALITY.md#publicação-e-rollback).

O código está preparado para deploy; não liga automaticamente uma conta Vercel, não publica nem altera o domínio existente. Dados locais não são transferidos entre domínios; usar exportação/restauro JSON para mudar de origem.

## Configurar a conta opcional (Supabase)

O [registo de configuração externa](supabase/SETUP.md) documenta o projeto configurado, as migrations aplicadas, os testes reais e o SMTP configurado com entrega de confirmação e recuperação validada. Não houve deploy desta configuração.

1. Criar um projeto Supabase. Em **Authentication → Providers**, ativar Email/password; manter confirmação de email e configurar a política de palavras-passe (a UI exige pelo menos 8 caracteres). Configurar SMTP para entrega fiável em produção, limites e proteção contra abuso no painel Auth.
2. Aplicar os ficheiros de `supabase/migrations/` pela ordem do nome, usando SQL Editor ou a CLI Supabase (`supabase db push` após ligar o projeto). Rever as tabelas, RLS e permissões após aplicar. O [contrato](supabase/CONTRACT.md) descreve snapshots, revisões, limites e recibos de migração. Não é necessário `service_role`.
3. Copiar `.env.example` para `.env.local`. Definir `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com a URL e a **publishable key** do projeto (Dashboard → Connect/API Keys). A URL deve usar HTTPS; HTTP só é aceite em loopback (`localhost`, `127.0.0.0/8` ou `[::1]`) para desenvolvimento local. URLs inválidas desativam o modo de conta antes de criar os clientes Supabase. A chave pública identifica o projeto; Auth e RLS autorizam os acessos. Nunca usar uma secret key ou `service_role` numa variável pública.
4. Em **Authentication → URL Configuration**, definir **Site URL** para o domínio de produção e permitir os redirects exatos `https://o-teu-dominio/` e `https://o-teu-dominio/?recovery=1`. Para desenvolvimento, acrescentar `http://localhost:3000/` e `http://localhost:3000/?recovery=1`. Permitir apenas origens de preview controladas, preferencialmente URLs exatos. Os emails de confirmação voltam a `/`; os de recuperação a `/?recovery=1`, onde se define a nova palavra-passe.
5. Na Vercel, definir ambas as variáveis em **Settings → Environment Variables** nos ambientes pretendidos e fazer um novo build. São incorporadas no cliente no build. Usar projetos Supabase separados para testes/preview e produção quando apropriado. Sem ambas as variáveis, só o modo local é apresentado.
6. Verificar com contas de teste distintas: confirmação de email, recuperação, gravação, revisões entre dispositivos, migração repetida e isolamento RLS pela Data API. Os testes com mocks não substituem estes passos. Nenhum projeto, credencial ou deploy é criado automaticamente por este código.

As ligações de confirmação e recuperação usam PKCE: devem ser abertas no mesmo navegador e origem onde foi iniciado o pedido. Abrir noutro dispositivo, limpar o armazenamento ou iniciar outro pedido pode invalidar o anterior; nesse caso, pedir uma nova ligação. Ligações antigas com access/refresh tokens no fragmento são rejeitadas e removidas da URL. O parâmetro `recovery=1` isolado não abre o formulário de palavra-passe. Uma sessão já guardada continua válida ao atualizar a aplicação.

Os parâmetros Auth são removidos da URL mesmo sem configuração Supabase válida, mantendo os parâmetros não relacionados e o acesso ao modo local. O formulário de recuperação fica vinculado ao utilizador e ao `session_id`: renovar o token da mesma sessão é permitido; uma sessão diferente, ausente ou inválida fecha o formulário. Antes de alterar a palavra-passe, a sessão é novamente verificada dentro do lock de mutação. A leitura do identificador no JWT serve apenas para continuidade da interface; a autenticação/autorização continua a ser feita pelo Supabase.

Na entrada dos callbacks (`/`), tokens na query são rejeitados pelo servidor antes de servir a página: resposta 303 sem cache para a mesma página, preservando parâmetros normais e removendo todos os parâmetros Auth, incluindo qualquer código misturado com tokens. Um fragmento de erro genérico substitui o fragmento original e é limpo pelo navegador; não autoriza recuperação nem cria uma sessão. A limpeza da query funciona também sem JavaScript. Códigos PKCE sem tokens continuam no fluxo normal, e tokens apenas no fragmento continuam a ser rejeitados pelo cliente. Este controlo não impede que o pedido inicial chegue à infraestrutura nem elimina logs anteriores; nunca colocar credenciais em URLs.

Os pedidos de registo/login/recuperação/alteração de palavra-passe/logout e a troca do código PKCE são exclusivos entre separadores, através de Web Locks. Durante um pedido, o formulário não pode ser fechado nem reutilizado. Se o navegador não disponibilizar esta API em contexto seguro, os pedidos de conta falham antes de enviar credenciais; o modo local mantém-se disponível.

A recuperação inicial e a renovação da sessão passam pelo mesmo lock, incluindo a persistência dos tokens. O cliente Auth só é criado depois de adquirir esse lock; subscrever eventos não inicia leituras ou renovações autónomas do SDK. A aplicação verifica a sessão a cada 30 segundos enquanto o separador está visível e ao recuperar o foco; se o lock estiver ocupado, adia a verificação. Sem Web Locks, também uma sessão já guardada fica impedida de enviar credenciais de renovação. Uma falha de recuperação é mostrada e permite iniciar sessão novamente ou continuar no modo local. Durante o arranque de um callback PKCE, a sessão antiga não é renovada antes da troca do código, para que um refresh inválido antigo não apague o verifier da ligação válida.

A migration `202610310004_account_resource_limits.sql` tem de ser aplicada antes de disponibilizar esta versão com contas. Além das 30 carteiras ativas e 3 MB, limita cada conta a 1 000 IDs de carteira ao longo da sua vida (incluindo apagadas), 1 000 recibos/chaves de importação e 60 chamadas de escrita confirmadas por janela de 60 segundos, incluindo repetições. O histórico existente é preservado; atingir a quota bloqueia crescimento, sem impedir leitura/alteração de IDs existentes. Os limites e a migração estão detalhados no [contrato](supabase/CONTRACT.md). Estes controlos não substituem limites Auth/infraestrutura para pedidos rejeitados, leituras ou abuso de registos/emails.

A migration `202611020005_account_strict_properties.sql` deve ser aplicada depois da 004 antes de disponibilizar esta versão com contas. Rejeita propriedades desconhecidas em carteiras e transações nas chamadas diretas à RPC, incluindo importações, antes de guardar ou calcular hashes. Não reescreve dados nem recibos existentes. A 005 foi aplicada e verificada no Supabase real em 2 de novembro de 2026; o [registo de aplicação](supabase/SETUP.md) contém a evidência e o [contrato](supabase/CONTRACT.md) documenta as limitações dos registos históricos.

O backend verifica o Bearer token com Auth `getUser`, deriva a identidade da sessão e usa o mesmo JWT para aceder à DB. As RPCs não recebem `user_id`; as tabelas têm RLS e as escritas diretas são revogadas. As respostas da API usam `Cache-Control: no-store`. Guardam-se as transações originais em JSONB, incluindo a ordem do array para desempatar datas iguais; fórmulas e dados de mercado não são persistidos na conta. Não há caches partilhadas de carteiras.

A sessão Auth é persistida pelo SDK Supabase no navegador; terminar sessão fecha imediatamente o espaço da conta e termina a sessão neste navegador. Uma falha é mostrada e permite repetir. O modo local não cifra dados; usar um dispositivo de confiança. Apagar a conta e exportações administrativas não têm interface nesta versão.

Aplicar também `202611030006_account_active_sessions.sql`, depois da 005, antes de aceitar dados reais. Exige que o `session_id` do JWT pertença ao utilizador e ainda exista em `auth.sessions`, tanto nas duas políticas de leitura como nas RPCs `account_snapshot` e `account_apply`. Após o logout confirmado no Auth, novas chamadas com o JWT antigo deixam de ler ou escrever dados da aplicação, mesmo antes de expirar. A implementação de escrita passa para o schema privado, sem execução pelos clientes, mantendo o contrato da RPC pública. Não altera carteiras, revisões, recibos ou sessões. Pedidos já iniciados podem concluir; esta verificação não cancela operações retroativamente nem protege outros serviços/tabelas sem políticas equivalentes.

Aplicar `202611100007_readable_account_function_names.sql` depois da 006 e, antes de publicar, `202611150008_account_release_compatibility.sql`. A 007 renomeia as RPCs para `get_account_portfolios` e `apply_account_changes`; a 008 repõe os nomes públicos anteriores como aliases autenticados, sem duplicar regras de escrita, permitindo rollback da aplicação. As duas migrations têm transações separadas: usar uma janela controlada na primeira aplicação; não há garantia de ausência de interrupção entre 007 e 008. A 008 publica apenas metadados constantes em `get_account_schema_contract()`. Builds Vercel de produção com conta configurada exigem esse contrato; uma BD incompatível ou indisponível faz falhar o build. Sem ambas as variáveis a aplicação mantém o modo local; configuração parcial falha o preflight. As migrations continuam pendentes de aplicação/validação real nesta alteração. Consultar o [contrato](supabase/CONTRACT.md#compatibilidade-de-release-migration-008).

Access/refresh tokens continuam acessíveis a JavaScript da mesma origem. A CSP restringe scripts através de um nonce aleatório por pedido e limita ligações ao próprio site, ao Supabase configurado e, quando necessário, ao Turnstile. O script de tema recebe o mesmo nonce. Os documentos passam a renderização dinâmica, sem cache de HTML, para não reutilizar nonces. Mantém-se `unsafe-inline` apenas para estilos devido aos gráficos e indicadores existentes, além das origens Google Fonts; em desenvolvimento permite-se `unsafe-eval` e WebSocket local. A CSP reduz exposição mas não elimina XSS nem torna os tokens HttpOnly; tal exigiria migrar o fluxo de autenticação para o servidor.

Para preparar proteção contra bots, criar um widget Cloudflare Turnstile com os hosts autorizados e definir a site key pública em `NEXT_PUBLIC_TURNSTILE_SITE_KEY` antes do build. O widget é apresentado em login, registo e recuperação; falha/expiração bloqueia o envio e cada tentativa exige um token novo. Só depois de disponibilizar o widget, configurar o segredo Turnstile e ativar CAPTCHA no Supabase Auth. Sem a variável, a aplicação mantém o fluxo anterior; sem enforcement no Supabase, os endpoints Auth diretos continuam sem esta proteção. Nunca guardar o segredo numa variável `NEXT_PUBLIC_*`. A quota de emails continua partilhada: manter limites e monitorização SMTP/Auth, mesmo com CAPTCHA. A Secret key e o fornecedor Turnstile foram guardados no Supabase em 4 de novembro de 2026, mantendo CAPTCHA desativado. A Site key pública foi configurada na Vercel para Production em 4 de novembro de 2026. A publicação do widget e a ativação da proteção continuam pendentes; consultar o [registo de configuração](supabase/SETUP.md).

Ativar **Secure password change / Require reauthentication when changing password** no Supabase após disponibilizar esta versão. Se Auth exigir reautenticação, a recuperação permite enviar/reenviar o código por email e repetir a alteração com o `nonce`; código inválido ou expirado não confirma a alteração. Esta etapa mantém o vínculo à sessão de recuperação. A política Supabase dispensa sessões criadas nas últimas 24 horas; não garante reautenticação em todas as alterações. **Require current password** é uma opção distinta e não deve ser ativada sem definir e validar o contrato da recuperação de acesso. A configuração externa continua pendente; a UI por si só não impõe a política a pedidos Auth diretos.

Referências oficiais: [Auth por palavra-passe](https://supabase.com/docs/guides/auth/passwords), [verificação getUser](https://supabase.com/docs/reference/javascript/auth-getuser), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) e [funções Postgres](https://supabase.com/docs/guides/database/functions).

## Estrutura

```text
src/app/                                 # App Router, layout e estilos
src/app/api/market/route.ts              # Composição do endpoint de mercado
src/app/api/account/route.ts             # Composição da API privada da conta
src/server/account/                      # Controller HTTP, casos de uso, repository RPC e erros
src/server/market/                       # Controller, service e adaptador Yahoo
src/server/geography/                    # Controller, service e adaptador geográfico
src/server/shared/                       # Auth, cliente Supabase por pedido e leitura HTTP limitada
supabase/                                # Contrato, migrations SQL e políticas RLS
src/app/(workspace)/                     # Rotas da aplicação; cada pasta corresponde a um caminho do URL
src/app/(workspace)/page.tsx             # /: página de entrada (sessão, conta ou modo local)
src/app/(workspace)/_components/         # Barra lateral, provider das carteiras, diálogos globais e sessão
src/app/(workspace)/carteira/            # /carteira: abre a última carteira ou o estado vazio
src/app/(workspace)/carteira/[id]/       # Layout e componentes da carteira aberta
src/app/(workspace)/carteira/[id]/_charts/     # Gráficos da visão geral e geografia dos ativos
src/app/(workspace)/carteira/[id]/geral/       # /carteira/<id>/geral
src/app/(workspace)/carteira/[id]/posicoes/    # /carteira/<id>/posicoes
src/app/(workspace)/carteira/[id]/transacoes/  # /carteira/<id>/transacoes
src/app/(workspace)/notas/               # /notas: metodologia dos cálculos
src/app/(workspace)/definicoes/          # /definicoes: definições da conta
src/components/                          # Diálogo, ícones, tema, períodos do gráfico e das posições e ordenação de tabelas partilhados
src/lib/account/                         # Conta local e workspace partilhado
src/lib/auth/                            # Sessão e integração Supabase no browser
src/lib/csv/                             # Importação/exportação e revisão CSV
src/lib/geography/                       # Parsers e dados geográficos
src/lib/market/                          # Datas de bolsa e dados intradiários
src/lib/portfolio/                       # Cálculos, histórico e carteira de demonstração
src/lib/validation.ts                    # Validação de ordens/carteiras
src/lib/storage.ts                       # Formato local versionado e validação
config/                                  # ESLint, Playwright e Prettier
scripts/                                 # Verificações e automações
public/                                  # CSV para download
tests/unit/                              # Testes determinísticos
tests/integration/                       # Testes de API, conta, release e scripts
tests/e2e/local/                         # Playwright com build sem Supabase
tests/e2e/account/                       # Playwright com Supabase simulado
tests/e2e/supabase-real/                 # Playwright com Supabase local real
tests/helpers/                           # Auxiliares partilhados
tests/fixtures/csv/                      # CSV de teste
```

As rotas compõem dependências por pedido. Os controllers tratam HTTP; os services validam e executam casos de uso sem conhecer HTTP ou parâmetros RPC. O repository de conta encapsula as RPCs e traduz SQLSTATE em erros da aplicação; transações, RLS, revisões e quotas continuam no PostgreSQL. Os adaptadores de fornecedores mantêm apenas caches públicas. Os parsers e auxiliares puros existentes permanecem em `src/lib/`.

### Diagnóstico de tempos das APIs

No DevTools do navegador, abre **Network**, seleciona um pedido `GET` para `/api/account`, `/api/market` ou `/api/geography` e consulta **Timing** e o cabeçalho de resposta `Server-Timing`. Os valores `dur` estão em milissegundos. `total` mede o processamento do handler até criar a resposta, incluindo a serialização JSON. Em `/api/account`, `auth` mede a autenticação e `account_read` mede a leitura do snapshot, incluindo a validação. Em mercado e geografia, `service` é a fase agregada do serviço e pode incluir cache e chamadas ao fornecedor; uma duração baixa não prova que o Yahoo foi consultado e a duração de uma cache não equivale ao tempo de uma chamada Yahoo. As fases podem decorrer em paralelo, pelo que não se devem somar como se fossem sequenciais. A medição não inclui rede nem inicialização fria anterior ao handler. Respostas HTTP devolvidas, incluindo erros de validação/autenticação, incluem o cabeçalho; exceções inesperadas propagadas sem resposta mantêm o comportamento atual e não produzem esse cabeçalho.

## Validação

```bash
npm test
npm run test:sql
npm run typecheck
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

O Playwright inicia `next start` depois do build e testa desktop/móvel, persistência, CSV, carteiras, falhas de dados e relatório. Os dados de mercado dos testes de UI são controlados para resultados determinísticos; não validam a disponibilidade real do Yahoo nem o comportamento de uma conta Vercel.

Se a porta 3100 estiver ocupada por outro worktree, definir `PLAYWRIGHT_PORT` com uma porta livre no comando de teste; o servidor e os callbacks usam a mesma origem isolada.

As specs Playwright estão organizadas por modo de build: `tests/e2e/local/` usa um build sem Supabase, `tests/e2e/account/` um build com Supabase simulado e `tests/e2e/supabase-real/` corre só através de `npm run test:e2e:supabase-real`. Cada job E2E da CI seleciona a sua pasta. O catálogo dos testes E2E, com o que cada um verifica, está em [tests/e2e/README.md](tests/e2e/README.md).

Os testes de conta no Playwright exigem um build com configuração pública fictícia, sem credenciais reais:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://rendimentos-test.supabase.co NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=public-test-key npm run build
TEST_ACCOUNT_AUTH=1 npm run test:e2e -- tests/e2e/account/
```

Estes testes interceptam Auth e `/api/account`; verificam UI, isolamento do estado e pedidos, sem comprovar a execução real do SQL/RLS ou entrega de emails. Um build sem configuração continua a suportar todos os fluxos locais.

Para testar a integração real com Auth, Mailpit, PostgREST, PostgreSQL, migrations e RLS, com Docker e Chromium disponíveis, executar:

```bash
npm run test:e2e:supabase-real
```

O comando usa Supabase CLI `3.2.0`, cria um projeto e portas temporários isolados, aplica as migrations do repositório e remove o projeto no fim. Cria duas contas sintéticas confirmadas apenas no Auth local. O Playwright entra pela interface, grava uma carteira, confirma-a pela RPC autenticada, recarrega a aplicação e prova o isolamento entre as sessões através das RPCs e de leituras sujeitas a RLS. Esta spec usa Chromium e corre separada da suite mockada. O service-role existe apenas no processo de preparação local e não é enviado à aplicação nem ao Playwright; URL de Supabase não loopback é rejeitada. O comando gera `.next` com a configuração local efémera; para voltar a usar o build normal, executa `npm run build` com a configuração pretendida.

O teste de registo usa um destinatário sintético e exige confirmação de email no Auth local. O Playwright verifica o bloqueio do login antes de confirmar, aguarda a mensagem no Mailpit por tempo limitado, segue a ligação real no navegador do registo e verifica o acesso à área de carteiras com a conta confirmada. O Mailpit recebe correio apenas na pilha de teste. As ligações de confirmação, os tokens e o conteúdo da caixa de correio ficam fora dos logs e dos artefactos de CI.

O mesmo comando corre no job `E2E Supabase local real` e faz parte do check agregador obrigatório. Uma base nova por execução evita estado partilhado entre branches e permite testar sessões Auth reais sem contas remotas nem secrets de CI. Um projeto remoto dedicado permitiria validar a configuração alojada, mas exigiria provisionamento, credenciais e limpeza de estado entre execuções. A entrega por SMTP externo, a recuperação de palavra-passe, a configuração de Auth em produção e Vercel ficam fora da cobertura desta suite. O binding de portas é controlado pelo runtime Docker. Usa uma máquina ou VM isolada para a execução local.

Para incluir Turnstile, acrescentar `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA` ao comando de build fictício e executar `TEST_ACCOUNT_AUTH=1 TEST_CAPTCHA=1 npm run test:e2e -- tests/e2e/account/`. O script/widget Cloudflare também é simulado; os testes verificam tokens novos por tentativa, bloqueio na expiração/falha, repetição e reautenticação com nonce. Não comprovam CAPTCHA ou SMTP reais. Não usar a chave de teste num build publicado. Os testes CSP verificam headers reais, nonces diferentes, hidratação e bloqueio de scripts sem nonce em Chromium.

Para verificar a entrada sem Supabase mesmo quando existe `.env.local`, usar um build com as variáveis públicas explicitamente vazias:

```bash
NEXT_PUBLIC_SUPABASE_URL= NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY= npm run build
TEST_NO_ACCOUNT_CONFIG=1 npm run test:e2e -- tests/e2e/local/
```

Depois dos testes com configuração fictícia ou vazia, executar novamente `npm run build` para repor a configuração local real.

Para testar conjuntamente a API e as migrations num PostgreSQL local em memória, sem credenciais nem dados reais:

```bash
npm ci --ignore-scripts
npm run test:sql
```

O teste usa o handler real da API e SQL real para verificar escrita/leitura no limite de 3 MB, rejeição de um byte adicional e preservação dos dados após a rejeição. Auth e o transporte RPC são injetados; este teste não comprova o fluxo completo numa deployment Vercel.

O PGlite é uma dependência de desenvolvimento com versão exata e lockfile. O job `SQL migrations and isolation` executa a mesma verificação no CI, incluindo migrações, isolamento entre utilizadores, permissões, conflitos e rollback. O argumento opcional com o caminho para outro módulo PGlite continua disponível para verificações locais.

### Manutenção e checks obrigatórios

O Dependabot está configurado para atualizações semanais de npm e GitHub Actions dirigidas à branch predefinida (`main`), sem `target-branch` explícito. Atualizações npm minor/patch são agrupadas por dependências de produção e desenvolvimento; versões major ficam em PRs individuais. As Actions são agrupadas num único PR.

O GitHub só ativa esta configuração quando `.github/dependabot.yml` existe na branch predefinida (`main`). O PR de migração inclui este ficheiro; o serviço só fica ativo depois do merge. A presença apenas na branch T3 não ativa o serviço. O PR draft #25 (`ci/activate-dependabot`) fica redundante após esta migração e deve ser tratado separadamente, sem merge. As atualizações de segurança do Dependabot continuam associadas à branch predefinida.

Os workflows de CI e CodeQL cobrem PRs e pushes para `main` e `t3/migrar-nextjs-vercel-portfolio`. Na proteção de ambas as branches, exigir `Quality, tests and build`, `SQL migrations and isolation`, `Dependency audit`, `CodeQL JavaScript/TypeScript`, `CodeQL` e `SonarCloud Code Analysis`, associados às Apps que os publicam, com a branch atualizada antes do merge. Ativar também a exigência de atualização da branch e aplicar as regras aos administradores. Preservar quaisquer proteções adicionais existentes. A publicação deste PR em draft não autoriza merge, passagem a pronto ou deploy manual.

O check `Quality, tests and build` agrega `Quality checks and build`, `E2E local`, `E2E account` e `E2E Supabase local real`; falhas, cancelamentos e skips de qualquer um impedem o sucesso. Os E2E são jobs independentes, cada um com build isolado; os dois primeiros guardam diagnósticos separados, enquanto a suite Supabase real remove os diagnósticos temporários para não persistir sessões. O Playwright rejeita `test.only` no CI. Auditoria e CodeQL correm também semanalmente; o evento agendado não executa os builds/E2E. O check adicional `CodeQL` foi confirmado num PR recente e mantém-se obrigatório no GitHub; não é exigido na Vercel porque não aparece nos checks de push da `main`.
