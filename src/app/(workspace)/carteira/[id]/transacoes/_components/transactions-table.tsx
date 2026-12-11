import { useState } from "react";
import type { OrderGain } from "@/lib/portfolio/portfolio";
import type { Currency, Order } from "@/lib/types";
import { Icon } from "@/components/icon";
import { useTableSort } from "@/components/sortable-table/use-table-sort";
import { SortableColumnHeading } from "@/components/sortable-table/sortable-column-heading";
import type { SortDirection } from "@/components/sortable-table/use-table-sort";
import { formatAssetMonogram } from "../../_components/format-values";
import {
  closeDetailsOnEscape,
  ListSearch,
  ListSortMenu,
} from "../../_components/list-toolbar";

type Filter = "all" | "buy" | "sell";
type Sort = "date" | "asset" | "total";
type OrderRow = { order: Order; registrationIndex: number; total: number };
const filterNames = { all: "Todas", buy: "Compras", sell: "Vendas" };
const sortNames = { date: "Data", asset: "Ativo", total: "Total" };
const monthFormat = new Intl.DateTimeFormat("pt-PT", {
  month: "short",
  timeZone: "UTC",
});
const quantity = (value: number) =>
  value.toLocaleString("pt-PT", { maximumFractionDigits: 8 });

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

function TransactionDetails({
  order,
  result,
  currency,
  onDelete,
}: {
  order: Order;
  result: OrderGain;
  currency: Currency;
  onDelete: (id: string) => void;
}) {
  const formattedGain = money(currency, result.gain, true);
  const remaining =
    result.shares === 0
      ? "Lote fechado"
      : `${quantity(result.shares)} em carteira`;
  return (
    <details
      className="transaction-details"
      onKeyDown={closeDetailsOnEscape}
    >
      <summary aria-label={`Ver detalhes de ${order.ticker} de ${order.date}`}>
        <span
          className="list-more"
          aria-hidden="true"
        >
          ···
        </span>
        <Icon name="chevron" />
      </summary>
      <div className="list-detail-panel">
        <dl className="transaction-mobile-detail">
          <div>
            <dt>Quantidade</dt>
            <dd>
              {quantity(order.shares)}{" "}
              {order.shares === 1 ? "unidade" : "unidades"}
            </dd>
          </div>
          <div>
            <dt>Preço por unidade</dt>
            <dd>{money(currency, order.pricebuy)}</dd>
          </div>
        </dl>
        <p className="transaction-detail-result">
          <strong>{formattedGain}</strong> · {percent(result.percent)}
          <br />
          {order.type === "sell"
            ? "Ganho realizado"
            : `Ganho total da compra · ${remaining}`}
        </p>
        <p className="transaction-explanation">
          {order.type === "buy"
            ? "Ganho total do lote: inclui o ganho realizado e o não realizado, em percentagem do custo original da compra."
            : "Ganho realizado nesta venda, em percentagem do custo das unidades vendidas."}
        </p>
        <button
          className="delete-button no-print"
          aria-label={`Remover ${order.ticker} de ${order.date}`}
          onClick={() => onDelete(order.id)}
        >
          Remover transação
        </button>
      </div>
    </details>
  );
}

/**
 * Short note under the gain: sales show the realized FIFO gain; purchases
 * show the total gain of their lot (realized plus unrealized).
 */
function gainKindLabel(order: Order, result: OrderGain) {
  if (order.type === "sell") return "Realizado · FIFO";

  return result.shares === 0 ? "Lote fechado · total" : "Lote · total";
}

function TransactionRow({
  order,
  total,
  result,
  currency,
  onDelete,
}: {
  order: Order;
  total: number;
  result: OrderGain;
  currency: Currency;
  onDelete: (id: string) => void;
}) {
  const formattedTotal = money(currency, total);
  const formattedGain = money(currency, result.gain, true);
  let gainClass = "";
  if (result.gain !== null && result.gain !== 0) {
    gainClass = result.gain > 0 ? "positive" : "negative";
  }
  const date = new Date(`${order.date}T00:00:00Z`);
  const formattedDate = `${date.getUTCDate()} ${monthFormat.format(date)} ${date.getUTCFullYear()}`;
  const operationName = order.type === "buy" ? "Compra" : "Venda";
  // On phones each amount gets its own line when it would squeeze the asset.
  const hasWideValues =
    Math.max(formattedTotal.length, formattedGain.length) > 14;
  return (
    <tr className={hasWideValues ? "transaction-wide-values" : undefined}>
      <td className="transaction-date">
        <time dateTime={order.date}>{formattedDate}</time>
      </td>
      <td className="transaction-asset">
        <div className="transaction-identity">
          <span
            className="asset-monogram"
            aria-hidden="true"
          >
            {formatAssetMonogram(order.ticker)}
          </span>
          <div>
            <strong>{order.ticker}</strong>
            <small className="transaction-name">{order.name}</small>
            <small className="transaction-mobile-description">
              {operationName} · {quantity(order.shares)} ×{" "}
              {money(currency, order.pricebuy)}
            </small>
          </div>
        </div>
      </td>
      <td className="transaction-operation">
        <span className={`order-badge ${order.type}`}>{operationName}</span>
      </td>
      <td className="transaction-units">
        <span>{quantity(order.shares)}</span>
      </td>
      <td className="transaction-price">{money(currency, order.pricebuy)}</td>
      <td className="transaction-total">
        <span className="transaction-mobile-label">Total</span>
        <strong
          className={
            formattedTotal.length > 24 ? "transaction-long-amount" : undefined
          }
        >
          {formattedTotal}
        </strong>
      </td>
      <td className="transaction-gain">
        <span className="transaction-mobile-label">Ganho</span>
        <span className={gainClass}>
          <strong
            className={
              formattedGain.length > 24 ? "transaction-long-amount" : undefined
            }
          >
            {formattedGain}
          </strong>
          <span className="gain-percent">{percent(result.percent)}</span>
        </span>
        <small className="transaction-result-kind">
          {gainKindLabel(order, result)}
        </small>
      </td>
      <td className="transaction-actions">
        {" "}
        <TransactionDetails
          order={order}
          result={result}
          currency={currency}
          onDelete={onDelete}
        />
      </td>
    </tr>
  );
}

type TransactionsToolbarProps = {
  filter: Filter;
  counts: Record<Filter, number>;
  onFilterChange: (filter: Filter) => void;
  search: string;
  onSearchChange: (search: string) => void;
  sort: Sort;
  onSortChange: (sort: Sort) => void;
  direction: SortDirection;
  onToggleDirection: () => void;
  onExport: () => void;
};

/** Type filters, search, sort and a CSV export shortcut, in reading order. */
function TransactionsToolbar({
  filter,
  counts,
  onFilterChange,
  search,
  onSearchChange,
  sort,
  onSortChange,
  direction,
  onToggleDirection,
  onExport,
}: TransactionsToolbarProps) {
  return (
    <div className="transactions-toolbar no-print">
      <div
        className="transaction-filters"
        role="group"
        aria-label="Tipo de transação"
      >
        {(["all", "buy", "sell"] as const).map((key) => (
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
      <ListSearch
        value={search}
        onChange={onSearchChange}
      />
      <ListSortMenu
        itemsName="transações"
        classPrefix="transaction"
        sortNames={sortNames}
        sort={sort}
        onSortChange={onSortChange}
        direction={direction}
        onToggleDirection={onToggleDirection}
      />
      {/* Shortcut to the same export as "Exportar transações CSV" in the
          data menu, which keeps its entry. */}
      <button
        type="button"
        className="button secondary transactions-export"
        aria-label="Exportar transações CSV"
        onClick={onExport}
      >
        <Icon name="download" />
        <span className="transactions-export-label">Exportar</span>
      </button>
    </div>
  );
}

export function TransactionsTable({
  orders,
  orderGains,
  currency,
  search,
  onSearchChange,
  onClearSearch,
  onExport,
  onDelete,
  compact = false,
}: {
  compact?: boolean;
  orders: Order[];
  orderGains: Map<string, OrderGain>;
  currency: Currency;
  search: string;
  onSearchChange: (search: string) => void;
  onClearSearch: () => void;
  onExport: () => void;
  onDelete: (id: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const sorting = useTableSort<Sort>("date", {
    date: "desc",
    asset: "asc",
    total: "desc",
  });
  const { sort, direction, selectSort, toggleDirection } = sorting;
  const counts = {
    all: orders.length,
    buy: orders.filter((order) => order.type === "buy").length,
    sell: orders.filter((order) => order.type === "sell").length,
  };
  const normalizedSearch = search.toLowerCase();
  const orderRows = orders.map((order, registrationIndex) => ({
    order,
    registrationIndex,
    total: order.pricebuy * order.shares,
  }));
  const filteredOrders = orderRows.filter(({ order }) => {
    const matchesType = filter === "all" || order.type === filter;
    const matchesSearch = `${order.ticker} ${order.name}`
      .toLowerCase()
      .includes(normalizedSearch);

    return matchesType && matchesSearch;
  });

  function compareOrders(left: OrderRow, right: OrderRow) {
    let comparison: number;
    if (sort === "date") {
      comparison = left.order.date.localeCompare(right.order.date);
    } else if (sort === "asset") {
      comparison = left.order.ticker.localeCompare(right.order.ticker, "pt-PT");
    } else {
      comparison = left.total - right.total;
    }

    // Sorting changes presentation only. Same-day ties retain registration order.
    const directedComparison = direction === "asc" ? comparison : -comparison;
    const newestFirst = right.order.date.localeCompare(left.order.date);
    return (
      directedComparison ||
      newestFirst ||
      left.registrationIndex - right.registrationIndex
    );
  }
  const visibleOrders = filteredOrders.sort(compareOrders);
  const emptyFilterMessage =
    filter === "buy"
      ? "Não tens compras registadas."
      : "Não tens vendas registadas.";
  const emptyMessage = search
    ? "Nenhuma transação corresponde à pesquisa."
    : emptyFilterMessage;

  return (
    <div
      className={`transactions-view fidelity-transactions ${compact ? "list-compact" : ""}`}
    >
      <TransactionsToolbar
        filter={filter}
        counts={counts}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={onSearchChange}
        sort={sort}
        onSortChange={selectSort}
        direction={direction}
        onToggleDirection={toggleDirection}
        onExport={onExport}
      />
      {visibleOrders.length ? (
        <table
          className="transactions-table"
          aria-label="Transações da carteira"
        >
          <thead>
            <tr>
              <SortableColumnHeading
                sortKey="date"
                label="Data"
                sorting={sorting}
                className="transaction-sort"
              />
              <SortableColumnHeading
                sortKey="asset"
                label="Ativo"
                sorting={sorting}
                className="transaction-sort"
              />
              <th scope="col">Operação</th>
              <th scope="col">Unidades</th>
              <th scope="col">Preço/un.</th>
              <SortableColumnHeading
                sortKey="total"
                label="Total"
                sorting={sorting}
                className="transaction-sort"
              />
              <th scope="col">Ganho</th>
              <th scope="col">
                <span className="visually-hidden">Detalhes</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleOrders.map(({ order, total }) => (
              <TransactionRow
                key={order.id}
                order={order}
                total={total}
                result={orderGains.get(order.id)!}
                currency={currency}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      ) : (
        <div className="transaction-empty no-results">
          <Icon name="transactions" />
          <p>{emptyMessage}</p>
          {search ? (
            <button
              className="text-button"
              onClick={onClearSearch}
            >
              Limpar pesquisa
            </button>
          ) : (
            <button
              className="text-button"
              onClick={() => setFilter("all")}
            >
              Ver todas as transações
            </button>
          )}
        </div>
      )}
      <p
        className="transaction-context"
        aria-live="polite"
        aria-atomic="true"
      >
        {visibleOrders.length} de {counts[filter]}{" "}
        {counts[filter] === 1 ? "transação" : "transações"} ·{" "}
        {filterNames[filter]}
        {search ? ` · Pesquisa: “${search}”` : ""}
        <span className="transaction-print-order">
          {" "}
          · {sortNames[sort]} ·{" "}
          {direction === "asc" ? "Ascendente" : "Descendente"}
        </span>
      </p>
    </div>
  );
}
