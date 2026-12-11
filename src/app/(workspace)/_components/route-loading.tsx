/**
 * Shown by `loading.tsx` while the next page streams in. Both boundaries sit
 * below the providers, which stay mounted; only the one in `carteira/[id]/`
 * also keeps the portfolio header and toolbar. The CSS fades it
 * in after a short delay so fast navigations never flash it. It uses
 * `aria-live` instead of `role="status"` so it does not compete with the
 * page notices, which are the status region of the workspace.
 */
export function RouteLoading() {
  return (
    <div
      className="route-loading no-print"
      aria-live="polite"
    >
      <span
        className="route-loading-dot"
        aria-hidden="true"
      />
      <p>Calma, já vais ver o teu dinheiro…</p>
    </div>
  );
}
