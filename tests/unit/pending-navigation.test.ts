import test from "node:test";
import assert from "node:assert/strict";
import {
  pendingNavigationAfterClick,
  type NavigationClick,
} from "../../src/app/(workspace)/_components/pending-navigation";

const plainClick: NavigationClick = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
};
const positions = { targetPathname: "/carteira/a/posicoes" };

test("clique simples noutra página marca o destino como pendente", () => {
  assert.deepEqual(
    pendingNavigationAfterClick(
      plainClick,
      "/carteira/a/geral",
      "/carteira/a/posicoes",
      null,
    ),
    positions,
  );
});

test("cliques que abrem outro separador ou foram cancelados não alteram a marca", () => {
  const ignored: Partial<NavigationClick>[] = [
    { metaKey: true },
    { ctrlKey: true },
    { shiftKey: true },
    { altKey: true },
    { button: 1 },
    { defaultPrevented: true },
  ];

  for (const override of ignored) {
    const click = { ...plainClick, ...override };
    const args = ["/carteira/a/geral", "/carteira/a/transacoes"] as const;

    assert.equal(pendingNavigationAfterClick(click, ...args, null), null);
    assert.equal(
      pendingNavigationAfterClick(click, ...args, positions),
      positions,
    );
  }
});

test("destino já aberto, mesmo com outra pesquisa, não fica pendente", () => {
  assert.equal(
    pendingNavigationAfterClick(
      plainClick,
      "/carteira/a/posicoes",
      "/carteira/a/posicoes?q=abc",
      null,
    ),
    null,
  );
});

test("clicar na página atual cancela uma navegação pendente noutro destino", () => {
  assert.equal(
    pendingNavigationAfterClick(
      plainClick,
      "/carteira/a/geral",
      "/carteira/a/geral",
      positions,
    ),
    null,
  );
});

test("clicar noutro destino substitui a marca anterior", () => {
  assert.deepEqual(
    pendingNavigationAfterClick(
      plainClick,
      "/carteira/a/geral",
      "/carteira/a/transacoes",
      positions,
    ),
    { targetPathname: "/carteira/a/transacoes" },
  );
});
