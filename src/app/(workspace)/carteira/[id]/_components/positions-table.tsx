import { useMemo, useState } from "react";
import {
  calculatePositionPeriodReturns,
  performancePeriods,
  type PerformancePeriod,
  type Position,
  type PositionPeriodReturn,
} from "@/lib/portfolio/portfolio";
import type { Currency, MarketData, Order } from "@/lib/types";
import { Icon } from "@/components/icon";
import {
  useTableSort,
  type TableSort,
} from "@/components/sortable-table/use-table-sort";
import { SortableColumnHeading } from "@/components/sortable-table/sortable-column-heading";
import { usePositionsPeriodPreference } from "@/components/positions-period/use-positions-period-preference";
import { formatAssetMonogram } from "./format-values";
import { closeDetailsOnEscape, ListSearch, ListSortMenu } from "./list-toolbar";

type Filter = "open" | "closed" | "all";
type Sort = "value" | "return" | "asset";
const filterNames = { open: "Abertas", closed: "Fechadas", all: "Todas" };
const sortNames = {
  value: "Valor atual",
  return: "Rentabilidade",
  asset: "Ativo",
};

function gainClass(value: number | null) {
  if (value === null || value === 0) return "";
  return value > 0 ? "positive" : "negative";
}

function displayedReturn(
  position: Position,
  periodReturns: Map<string, PositionPeriodReturn> | null,
): PositionPeriodReturn {
  if (position.shares === 0) {
    return { gain: position.realized, percent: position.realizedPercent };
  }
  if (periodReturns === null) {
    return { gain: position.unrealized, percent: position.unrealizedPercent };
  }
  return periodReturns.get(position.ticker) ?? { gain: null, percent: null };
}

function positionQuoteStatus(
  position: Position,
  loading: boolean,
  quoteDate: Date | null,
) {
  if (loading) return "A atualizar…";
  if (position.issue !== null && position.issue !== undefined)
    return position.issue;
  if (position.price === null) return "Sem cotação";
  if (!quoteDate) return "Data indisponível";

  const time = quoteDate.toLocaleTimeString("pt-PT", {
    timeZone: "Europe/Lisbon",
    hour: "2-digit",
    minute: "2-digit",
  });
  return `Atualizado às ${time}`;
}

function money(currency: Currency, value: number | null, signed = false) {
  return value === null
    ? "—"
    : value.toLocaleString("pt-PT", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
        signDisplay: signed ? "exceptZero" : "auto",
      });
}
const percent = (value: number | null) =>
  value === null
    ? "—"
    : `${value.toLocaleString("pt-PT", { maximumFractionDigits: 2, signDisplay: "exceptZero" })}%`;
const quantity = (value: number) =>
  value.toLocaleString("pt-PT", { maximumFractionDigits: 8 });

function PositionDetails({
  position,
  currency,
  quoteStatus,
  fullDate,
}: {
  position: Position;
  currency: Currency;
  quoteStatus: string;
  fullDate?: string;
}) {
  const closed = position.shares === 0;
  return (
    <details
      className="position-details"
      onKeyDown={closeDetailsOnEscape}
    >
      <summary aria-label={`Ver detalhes de ${position.ticker}`}>
        <span
          className="list-more"
          aria-hidden="true"
        >
          ···
        </span>
        <Icon name="chevron" />
      </summary>
      <dl className="list-detail-panel">
        <div className="position-additional-detail">
          <dt>Quantidade</dt>
          <dd>
            {quantity(position.shares)}{" "}
            {position.shares === 1 ? "unidade" : "unidades"}
          </dd>
        </div>
        <div className="position-additional-detail">
          <dt>Custo médio FIFO</dt>
          <dd>{closed ? "—" : money(currency, position.average)}</dd>
        </div>
        <div className="position-additional-detail">
          <dt>Cotação</dt>
          <dd>
            {money(currency, position.price)}
            <small>{quoteStatus}</small>
          </dd>
        </div>
        <div>
          <dt>Ganho realizado</dt>
          <dd className={gainClass(position.realized)}>
            {money(currency, position.realized, true)}{" "}
            <span>{percent(position.realizedPercent)}</span>
          </dd>
        </div>
        <div>
          <dt>Data da cotação</dt>
          <dd>{fullDate ? `${fullDate} (Lisboa)` : "Indisponível"}</dd>
        </div>
      </dl>
    </details>
  );
}

function validQuoteDate(asOf: string | null | undefined) {
  const date = asOf ? new Date(asOf) : null;
  return date && Number.isFinite(date.getTime()) ? date : null;
}

type PositionsToolbarProps = {
  period: PerformancePeriod;
  onPeriodChange: (period: PerformancePeriod) => void;
  filter: Filter;
  counts: Record<Filter, number>;
  onFilterChange: (filter: Filter) => void;
  search: string;
  onSearchChange: (search: string) => void;
  sort: Sort;
  onSortChange: (sort: Sort) => void;
  direction: "asc" | "desc";
  onToggleDirection: () => void;
};

/** State filters, return period, search and sort, in reading order. */
function PositionsToolbar({
  period,
  onPeriodChange,
  filter,
  counts,
  onFilterChange,
  search,
  onSearchChange,
  sort,
  onSortChange,
  direction,
  onToggleDirection,
}: PositionsToolbarProps) {
  return (
    <div className="positions-toolbar no-print">
      <div
        className="position-filters"
        role="group"
        aria-label="Estado das posições"
      >
        {(["open", "closed", "all"] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => onFilterChange(key)}
          >
            {filterNames[key]} <span>{counts[key]}</span>
          </button>
        ))}
      </div>
      <div
        className="segments position-period"
        role="group"
        aria-label="Período da rentabilidade"
      >
        {performancePeriods.map((performancePeriod) => (
          <button
            key={performancePeriod}
            type="button"
            aria-pressed={period === performancePeriod}
            onClick={() => onPeriodChange(performancePeriod)}
          >
            {performancePeriod}
          </button>
        ))}
      </div>
      <ListSearch
        value={search}
        onChange={onSearchChange}
      />
      <ListSortMenu
        itemsName="posições"
        classPrefix="position"
        sortNames={sortNames}
        sort={sort}
        onSortChange={onSortChange}
        direction={direction}
        onToggleDirection={onToggleDirection}
      />
    </div>
  );
}

function usePositionPeriodReturns({
  orders,
  market,
  currency,
  compact,
}: {
  orders: Order[];
  market: MarketData;
  currency: Currency;
  compact: boolean;
}) {
  const preferredPeriod = usePositionsPeriodPreference();
  const [selectedPeriod, setSelectedPeriod] =
    useState<PerformancePeriod | null>(null);
  // A escolha nos botões vale só para esta vista; sem escolha, segue a
  // preferência das Definições, tal como o gráfico. A tabela compacta da visão
  // geral não tem seletor e mostra sempre a rentabilidade desde a aquisição.
  const period = compact ? "Máximo" : (selectedPeriod ?? preferredPeriod);
  const endDate = new Date().toISOString().slice(0, 10);
  const periodReturns = useMemo(
    () =>
      period === "Máximo"
        ? null
        : calculatePositionPeriodReturns({
            orders,
            market,
            currency,
            period,
            end: endDate,
          }),
    [orders, market, currency, period, endDate],
  );

  return { period, setPeriod: setSelectedPeriod, periodReturns };
}

function positionColumnHeadings(filter: Filter, period: PerformancePeriod) {
  const periodSuffix =
    period !== "Máximo" && filter !== "closed" ? ` (${period})` : "";
  const gainHeading =
    filter === "closed"
      ? "Ganho realizado"
      : `${filter === "open" ? "Ganho não realizado" : "Ganho"}${periodSuffix}`;
  const returnHeading = periodSuffix
    ? `Rentabilidade${periodSuffix}`
    : "Rentabilidade";

  return { returnHeading, gainHeading };
}

function PositionsEmptyState({
  message,
  search,
  filter,
  onClearSearch,
  onShowAll,
}: {
  message: string;
  search: string;
  filter: Filter;
  onClearSearch: () => void;
  onShowAll: () => void;
}) {
  return (
    <div className="position-empty no-results">
      <Icon name="positions" />
      <p>{message}</p>
      {search ? (
        <button
          className="text-button"
          onClick={onClearSearch}
        >
          Limpar pesquisa
        </button>
      ) : filter !== "all" ? (
        <button
          className="text-button"
          onClick={onShowAll}
        >
          Ver todas as posições
        </button>
      ) : null}
    </div>
  );
}

function PositionGainCell({
  closed,
  gain,
  gainPercent,
  period,
  showRealizedNote,
}: {
  closed: boolean;
  gain: number | null;
  gainPercent: number | null;
  period: PerformancePeriod;
  showRealizedNote: boolean;
}) {
  const mobileLabel = closed
    ? "Rentabilidade realizada"
    : `Rentabilidade${period !== "Máximo" ? ` (${period})` : ""}`;

  return (
    <td
      className={`position-gain ${closed ? "position-gain-realized" : ""} ${gainClass(gain)}`}
    >
      <span className="position-mobile-label">{mobileLabel}</span>
      <strong className="gain-percent">{percent(gainPercent)}</strong>
      {showRealizedNote ? (
        <small className="position-period-note">Realizado</small>
      ) : null}
    </td>
  );
}

/** Monogram, ticker and name; on phones "9 un. · 644,70 €" for open ones. */
function PositionAssetCell({
  position,
  currency,
}: {
  position: Position;
  currency: Currency;
}) {
  const closed = position.shares === 0;
  const yahooHref = `https://finance.yahoo.com/quote/${encodeURIComponent(position.ticker)}`;

  return (
    <td className="position-asset">
      <div className="asset-cell">
        <span
          className="asset-monogram"
          aria-hidden="true"
        >
          {formatAssetMonogram(position.ticker)}
        </span>
        <div className="position-identity">
          <a
            href={yahooHref}
            target="_blank"
            rel="noreferrer"
            aria-label={`${position.ticker} no Yahoo Finance (abre num novo separador)`}
          >
            {position.ticker} <Icon name="external" />
          </a>
          <small className="position-name">{position.name}</small>
          {closed ? null : (
            <small className="position-mobile-units">
              {quantity(position.shares)} un. ·{" "}
              {money(currency, position.price)}
            </small>
          )}
        </div>
        {closed ? <span className="position-badge">Fechada</span> : null}
      </div>
    </td>
  );
}

function PositionRow({
  position,
  returnValue,
  showRealizedNote,
  period,
  market,
  currency,
  loading,
}: {
  position: Position;
  returnValue: PositionPeriodReturn;
  showRealizedNote: boolean;
  period: PerformancePeriod;
  market: MarketData;
  currency: Currency;
  loading: boolean;
}) {
  const closed = position.shares === 0;
  const gain = returnValue.gain;
  const gainPercent = returnValue.percent;
  const asOf = market[position.ticker]?.asOf;
  const validDate = validQuoteDate(asOf);
  const fullDate = validDate?.toLocaleString("pt-PT", {
    timeZone: "Europe/Lisbon",
  });
  const quoteStatus = positionQuoteStatus(position, loading, validDate);
  const hasWideValues =
    Math.max(
      money(currency, position.value).length,
      money(currency, gain, true).length,
    ) > 18 || quantity(position.shares).length > 12;

  return (
    <tr
      className={`${closed ? "position-closed" : ""} ${hasWideValues ? "position-wide-values" : ""}`}
    >
      <PositionAssetCell
        position={position}
        currency={currency}
      />
      <td className="position-holding">
        <span className="position-mobile-label">Unidades</span>
        <strong>{quantity(position.shares)}</strong>
      </td>
      <td className="position-quote">
        <span title={quoteStatus}>{money(currency, position.price)}</span>
        {position.issue ? (
          <small className="quote-issue">{position.issue}</small>
        ) : null}
      </td>
      <td className="position-value">
        <span className="position-mobile-label">Valor atual</span>
        <strong>{money(currency, position.value)}</strong>
        {position.issue && !closed ? (
          <small className="position-value-issue">{position.issue}</small>
        ) : null}
      </td>
      <td className={`position-profit ${gainClass(gain)}`}>
        <span className="position-mobile-label">Ganho</span>
        <strong>{money(currency, gain, true)}</strong>
      </td>
      <PositionGainCell
        closed={closed}
        gain={gain}
        gainPercent={gainPercent}
        period={period}
        showRealizedNote={showRealizedNote}
      />
      <td className="position-actions">
        <PositionDetails
          position={position}
          currency={currency}
          quoteStatus={quoteStatus}
          fullDate={fullDate}
        />
      </td>
    </tr>
  );
}

/** Column order of the reference: gain in money, then the return. */
function PositionsTableHead({
  sorting,
  gainHeading,
  returnHeading,
}: {
  sorting: TableSort<Sort>;
  gainHeading: string;
  returnHeading: string;
}) {
  return (
    <thead>
      <tr>
        <SortableColumnHeading
          sortKey="asset"
          label="Ativo"
          sorting={sorting}
          className="position-sort"
        />
        <th scope="col">Unidades</th>
        <th scope="col">Cotação</th>
        <SortableColumnHeading
          sortKey="value"
          label="Valor atual"
          sorting={sorting}
          className="position-sort"
        />
        <th scope="col">{gainHeading}</th>
        <SortableColumnHeading
          sortKey="return"
          label={returnHeading}
          sorting={sorting}
          className="position-sort"
        />
        <th scope="col">
          <span className="visually-hidden">Detalhes</span>
        </th>
      </tr>
    </thead>
  );
}

export function PositionsTable({
  positions,
  orders,
  market,
  currency,
  loading,
  search,
  onSearchChange,
  onClearSearch,
  compact = false,
}: {
  compact?: boolean;
  positions: Position[];
  orders: Order[];
  market: MarketData;
  currency: Currency;
  loading: boolean;
  search: string;
  onSearchChange: (search: string) => void;
  onClearSearch: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("open");
  const { period, setPeriod, periodReturns } = usePositionPeriodReturns({
    orders,
    market,
    currency,
    compact,
  });
  const sorting = useTableSort<Sort>("value", {
    value: "desc",
    return: "desc",
    asset: "asc",
  });
  const { sort, direction, selectSort, toggleDirection } = sorting;
  const counts = {
    open: positions.filter((position) => position.shares > 0).length,
    closed: positions.filter((position) => position.shares === 0).length,
    all: positions.length,
  };
  const normalizedSearch = search.toLowerCase();
  const filteredPositions = positions.filter((position) => {
    const matchesState =
      filter === "all" ||
      (filter === "open" ? position.shares > 0 : position.shares === 0);
    const matchesSearch = `${position.ticker} ${position.name}`
      .toLowerCase()
      .includes(normalizedSearch);

    return matchesState && matchesSearch;
  });

  function comparePositions(leftPosition: Position, rightPosition: Position) {
    let comparison: number;
    if (sort === "asset") {
      comparison = leftPosition.ticker.localeCompare(
        rightPosition.ticker,
        "pt-PT",
      );
    } else {
      const leftValue =
        sort === "value"
          ? leftPosition.value
          : displayedReturn(leftPosition, periodReturns).percent;
      const rightValue =
        sort === "value"
          ? rightPosition.value
          : displayedReturn(rightPosition, periodReturns).percent;

      // Missing observations always follow known values, including a valid zero.
      if (leftValue === null) {
        return rightValue === null
          ? leftPosition.ticker.localeCompare(rightPosition.ticker)
          : 1;
      }
      if (rightValue === null) return -1;

      comparison = leftValue - rightValue;
    }

    const directedComparison = direction === "asc" ? comparison : -comparison;
    return (
      directedComparison ||
      leftPosition.ticker.localeCompare(rightPosition.ticker)
    );
  }
  const visiblePositions = filteredPositions.sort(comparePositions);
  const { returnHeading, gainHeading } = positionColumnHeadings(filter, period);
  const emptyMessage = search
    ? "Nenhuma posição corresponde à pesquisa."
    : {
        open: "Não tens posições abertas.",
        closed: "Não tens posições fechadas.",
        all: "Não existem posições para mostrar.",
      }[filter];

  return (
    <div
      className={`positions-view fidelity-positions ${compact ? "list-compact" : ""}`}
    >
      {/* The overview list has no toolbar: its search sits in the panel
          heading and it always shows open positions since acquisition. */}
      {compact ? null : (
        <PositionsToolbar
          period={period}
          onPeriodChange={setPeriod}
          filter={filter}
          counts={counts}
          onFilterChange={setFilter}
          search={search}
          onSearchChange={onSearchChange}
          sort={sort}
          onSortChange={selectSort}
          direction={direction}
          onToggleDirection={toggleDirection}
        />
      )}
      {visiblePositions.length ? (
        <table
          className="positions-table"
          aria-label="Posições da carteira"
        >
          <PositionsTableHead
            sorting={sorting}
            gainHeading={gainHeading}
            returnHeading={returnHeading}
          />
          <tbody>
            {visiblePositions.map((position) => (
              <PositionRow
                key={position.ticker}
                position={position}
                returnValue={displayedReturn(position, periodReturns)}
                period={period}
                showRealizedNote={
                  filter === "all" &&
                  period !== "Máximo" &&
                  position.shares === 0
                }
                market={market}
                currency={currency}
                loading={loading}
              />
            ))}
          </tbody>
        </table>
      ) : (
        <PositionsEmptyState
          message={emptyMessage}
          search={search}
          filter={filter}
          onClearSearch={onClearSearch}
          onShowAll={() => setFilter("all")}
        />
      )}
      <p
        className="position-context"
        aria-live="polite"
        aria-atomic="true"
      >
        {visiblePositions.length} de {counts[filter]}{" "}
        {counts[filter] === 1 ? "posição" : "posições"} · {filterNames[filter]}
        {search ? ` · Pesquisa: “${search}”` : ""}
        {!compact && period !== "Máximo" ? ` · Rentabilidade: ${period}` : ""}
        <span className="position-print-order">
          {" "}
          · {sortNames[sort]} ·{" "}
          {direction === "asc" ? "Ascendente" : "Descendente"}
        </span>
      </p>
    </div>
  );
}
