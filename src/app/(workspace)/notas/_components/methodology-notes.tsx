import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Icon } from "@/components/icon";

type MethodologyNotesProps = {
  isAccountMode: boolean;
};

type NoteSectionSummary = {
  id: string;
  title: string;
};

const noteSections: NoteSectionSummary[] = [
  { id: "fifo", title: "Custo de aquisição FIFO" },
  { id: "roi", title: "Ganho e ROI total" },
  { id: "posicoes-abertas", title: "Rentabilidade das posições abertas" },
  { id: "ganho-transacao", title: "Ganho por transação" },
  { id: "historico", title: "Histórico da carteira" },
  { id: "moedas", title: "Moedas, preços e limites" },
  { id: "exportar", title: "Guardar e exportar" },
  { id: "projeto", title: "Sobre o projeto" },
];

// A section becomes the current one once its top passes this line, which
// sits just under the sticky mobile bar.
const ACTIVE_SECTION_OFFSET = 120;

function sectionNumber(id: string): string {
  const index = noteSections.findIndex((section) => section.id === id);
  return String(index + 1).padStart(2, "0");
}

function findSectionInView(): string {
  const scroller = document.scrollingElement;
  const reachedPageEnd =
    scroller !== null &&
    scroller.scrollTop + window.innerHeight >= scroller.scrollHeight - 2;

  // The last sections may never reach the top line on a short page.
  if (reachedPageEnd) return noteSections[noteSections.length - 1].id;

  let currentId = noteSections[0].id;
  for (const section of noteSections) {
    const element = document.getElementById(section.id);
    const top = element?.getBoundingClientRect().top;
    if (top !== undefined && top <= ACTIVE_SECTION_OFFSET) {
      currentId = section.id;
    }
  }
  return currentId;
}

/** Follows the scroll position to mark the index link of the section being read. */
function useActiveNoteSection() {
  const [activeId, setActiveId] = useState(noteSections[0].id);

  useEffect(function followScrollPosition() {
    function updateActiveSection() {
      setActiveId(findSectionInView());
    }

    updateActiveSection();
    // Capture scrolls from any scroller, not only the document.
    document.addEventListener("scroll", updateActiveSection, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      document.removeEventListener("scroll", updateActiveSection, {
        capture: true,
      });
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  return { activeId, setActiveId };
}

type NoteSectionProps = {
  id: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

function NoteSection({ id, defaultOpen = false, children }: NoteSectionProps) {
  const title = noteSections.find((section) => section.id === id)?.title;

  return (
    <details
      className="notes-disclosure"
      id={id}
      open={defaultOpen}
    >
      <summary>
        <span
          className="note-number"
          aria-hidden="true"
        >
          {sectionNumber(id)}
        </span>
        {/* A heading is valid summary content and keeps each section in the
            screen reader's heading list. */}
        <h2 className="note-title">{title}</h2>
        <Icon name="chevron" />
      </summary>
      <div className="note-body">{children}</div>
    </details>
  );
}

export function MethodologyNotes({ isAccountMode }: MethodologyNotesProps) {
  const { activeId, setActiveId } = useActiveNoteSection();

  function openNoteSection(event: MouseEvent<HTMLElement>) {
    const link = (event.target as HTMLElement).closest("a");
    const target = link?.getAttribute("href")?.slice(1);
    if (!target) return;

    document.getElementById(target)?.setAttribute("open", "");
    setActiveId(target);
  }

  return (
    <div className="notes-layout">
      <aside className="panel notes-index no-print">
        <strong>Nesta página</strong>
        <nav
          aria-label="Índice das notas"
          onClick={openNoteSection}
        >
          {noteSections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-current={activeId === section.id ? "location" : undefined}
            >
              <span
                className="note-number"
                aria-hidden="true"
              >
                {sectionNumber(section.id)}
              </span>
              {section.title}
            </a>
          ))}
        </nav>
      </aside>
      <div className="notes">
        <NoteSection
          id="fifo"
          defaultOpen
        >
          <p>
            Cada venda consome primeiro as unidades compradas há mais tempo. O
            ganho realizado é a receita da venda menos o custo desses lotes. O
            custo médio FIFO é a média dos lotes que continuam abertos. No mesmo
            dia, preservamos a ordem de registo das transações.
          </p>
          <code className="formula">
            Ganho realizado = Valor da venda − Custo de aquisição FIFO
          </code>
        </NoteSection>
        <NoteSection
          id="roi"
          defaultOpen
        >
          <p>
            Ganho não realizado = valor das posições abertas − custo FIFO dos
            lotes restantes. Ganho total = realizado + não realizado. ROI =
            ganho total ÷ valor de todas as compras × 100. Não é uma taxa
            anualizada nem uma rentabilidade ponderada pelo tempo.
          </p>
          <code className="formula">
            ROI total = Ganho total ÷ Compras acumuladas × 100
          </code>
          <p>
            Na tabela de posições, o período predefinido das Definições é
            independente do gráfico, e os botões alteram apenas a vista atual;
            as posições abertas usam o custo FIFO dos lotes ainda detidos no
            início do intervalo ou o preço de compra dos lotes adquiridos
            durante ele.
          </p>
        </NoteSection>
        <NoteSection id="posicoes-abertas">
          <p>
            Ganho não realizado ÷ custo FIFO das posições abertas × 100. Sem
            posições abertas, a percentagem fica indisponível. O toggle do
            gráfico permite consultar esta métrica ou o ROI total. No histórico,
            consideramos as posições abertas em cada data; as vendas podem
            alterar a percentagem sem alterar as cotações.
          </p>
        </NoteSection>
        <NoteSection id="ganho-transacao">
          <p>
            Nas compras, mostramos o ganho total do lote: o realizado nas vendas
            mais o não realizado das unidades ainda em carteira, sobre o custo
            original da compra. Nas vendas, mostramos o ganho realizado sobre o
            custo FIFO das unidades vendidas. Os preços das transações devem ser
            superiores a zero. Os valores não incluem comissões nem impostos.
          </p>
        </NoteSection>
        <NoteSection id="historico">
          <p>
            Em 1D, usamos observações intradiárias de cinco minutos do dia UTC,
            com horas em UTC e possíveis atrasos. Sem esses dados, o gráfico
            fica indisponível. Em falhas curtas, reutilizamos a última cotação
            válida por até 15 minutos e identificamos o valor como estimado;
            após esse prazo, mantemos a interrupção, mesmo que outra bolsa
            esteja aberta. Como as transações não têm hora, as transações do dia
            aplicam-se a todas as observações desse dia, pela ordem de registo.
            Reconstruímos a carteira com fechos diários em 5D e 1M e semanais
            nos restantes períodos, usando apenas preços desse dia ou
            anteriores, nas datas disponíveis dos ativos da carteira. Em Máximo,
            a carteira mantém os custos originais. Em 1D, 5D, 1M, 6M, YTD e 1A,
            as posições iniciais usam o último fecho anterior ao início efetivo
            do intervalo. A rentabilidade total inclui as compras e vendas do
            período; nas posições abertas, só contam os lotes ainda detidos,
            desde o início do intervalo ou a aquisição. 1D abrange o dia atual e
            5D os últimos cinco dias de calendário. YTD começa em 1 de janeiro.
            As compras entram integralmente na base, sem ponderação temporal.
          </p>
        </NoteSection>
        <NoteSection id="moedas">
          <p>
            Os preços das ordens devem estar na moeda da carteira. Cotações
            noutra moeda não são convertidas e impedem a valorização de posições
            abertas. Dividendos, impostos, comissões e ajustes automáticos de
            quantidades por splits não estão incluídos. O Yahoo pode ajustar
            retroativamente os preços históricos por splits; nesses ativos,
            adapta também as transações antes de interpretar a série.
          </p>
        </NoteSection>
        <NoteSection id="exportar">
          <p>
            {isAccountMode
              ? "As carteiras deste modo são guardadas na tua conta e podem ser abertas noutros dispositivos. As carteiras locais permanecem separadas."
              : "Os dados ficam apenas neste navegador. Não sincronizam com outros dispositivos. A limpeza dos dados do navegador remove as carteiras."}{" "}
            Exporta regularmente uma cópia JSON. O CSV contém apenas as
            transações da carteira selecionada. «Relatório PDF» abre a impressão
            do navegador: escolhe «Guardar como PDF».
          </p>
        </NoteSection>
        <NoteSection id="projeto">
          <p>
            Criado por Pedro, estudante de Engenharia Informática, para
            acompanhar investimentos de forma simples. A integração Yahoo
            Finance é não oficial e pode sofrer atrasos ou interrupções.
          </p>
        </NoteSection>
      </div>
    </div>
  );
}
