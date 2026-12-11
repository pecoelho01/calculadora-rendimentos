import type { KeyboardEvent } from "react";
import { Icon } from "@/components/icon";
import type { SortDirection } from "@/components/sortable-table/use-table-sort";

/** Closes a disclosure with Escape and returns focus to its summary. */
export function closeDetailsOnEscape(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key !== "Escape") return;

  event.preventDefault();
  event.currentTarget.open = false;
  event.currentTarget.querySelector("summary")?.focus();
}

type ListSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

/** Asset search shared by the positions and transactions lists. */
export function ListSearch({ value, onChange }: ListSearchProps) {
  return (
    <label className="search">
      <Icon name="search" />
      <input
        aria-label="Pesquisar ativo"
        placeholder="Pesquisar ativo…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

type ListSortMenuProps<Sort extends string> = {
  /** Plural noun used in the accessible names, such as "posições". */
  itemsName: "posições" | "transações";
  /** Class prefix kept from the previous markup ("position", "transaction"). */
  classPrefix: "position" | "transaction";
  sortNames: Record<Sort, string>;
  sort: Sort;
  onSortChange: (sort: Sort) => void;
  direction: SortDirection;
  onToggleDirection: () => void;
};

/**
 * Sort field and direction, for phones only: they open from a compact button
 * next to the search. On desktop the table headings sort, so the menu is
 * hidden by CSS.
 */
export function ListSortMenu<Sort extends string>({
  itemsName,
  classPrefix,
  sortNames,
  sort,
  onSortChange,
  direction,
  onToggleDirection,
}: ListSortMenuProps<Sort>) {
  const sortKeys = Object.keys(sortNames) as Sort[];
  const directionName = direction === "asc" ? "ascendente" : "descendente";

  return (
    <details
      className="list-filter-menu"
      onKeyDown={closeDetailsOnEscape}
    >
      <summary aria-label={`Ordenação das ${itemsName}`}>
        <Icon name="sort" />
      </summary>
      <div className="list-filter-content">
        <div className={`${classPrefix}-order`}>
          <label>
            <span>Ordenar por</span>
            <select
              aria-label={`Ordenar ${itemsName} por`}
              value={sort}
              onChange={(event) => onSortChange(event.target.value as Sort)}
            >
              {sortKeys.map((key) => (
                <option
                  key={key}
                  value={key}
                >
                  {sortNames[key]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={`${classPrefix}-direction`}
            onClick={onToggleDirection}
            aria-label={`Ordenação ${directionName}. Inverter ordem`}
          >
            <span aria-hidden="true">{direction === "asc" ? "↑" : "↓"}</span>
          </button>
        </div>
      </div>
    </details>
  );
}
