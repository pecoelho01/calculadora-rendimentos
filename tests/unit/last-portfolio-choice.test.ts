import test from "node:test";
import assert from "node:assert/strict";
import {
  LAST_PORTFOLIO_KEY,
  readLastPortfolioIds,
} from "../../src/lib/storage";
import {
  chooseAndRememberPortfolioPath,
  choosePortfolio,
  storageModeFor,
} from "../../src/app/(workspace)/_components/last-portfolio-choice";

const portfolios = [{ id: "first" }, { id: "second" }, { id: "third" }];

test("escolhe a carteira memorizada quando ainda existe", () => {
  assert.equal(choosePortfolio(portfolios, "second")?.id, "second");
});

test("recorre à primeira carteira sem memória ou com id desaparecido", () => {
  assert.equal(choosePortfolio(portfolios, undefined)?.id, "first");
  assert.equal(choosePortfolio(portfolios, "removed")?.id, "first");
});

test("não escolhe nada sem carteiras", () => {
  assert.equal(choosePortfolio([], "second"), undefined);
});

test("o modo de armazenamento depende da identidade", () => {
  assert.equal(storageModeFor(null), "local");
  assert.equal(
    storageModeFor({
      userId: "u",
      email: "a@example.invalid",
      accessToken: "t",
    }),
    "account",
  );
});

function createStorage(initial?: string) {
  const values = new Map<string, string>();
  if (initial !== undefined) values.set(LAST_PORTFOLIO_KEY, initial);
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  } as Storage;
}

test("devolve o caminho da carteira memorizada e volta a gravá-la", () => {
  const storage = createStorage(JSON.stringify({ account: "second" }));

  assert.equal(
    chooseAndRememberPortfolioPath(portfolios, "account", storage),
    "/carteira/second/geral",
  );
  assert.deepEqual(readLastPortfolioIds(storage), { account: "second" });
});

test("sem memória grava a primeira carteira apenas no modo pedido", () => {
  const storage = createStorage(JSON.stringify({ local: "third" }));

  assert.equal(
    chooseAndRememberPortfolioPath(portfolios, "account", storage),
    "/carteira/first/geral",
  );
  assert.deepEqual(readLastPortfolioIds(storage), {
    local: "third",
    account: "first",
  });
});

test("sem carteiras devolve null e não grava nada", () => {
  const storage = createStorage();

  assert.equal(chooseAndRememberPortfolioPath([], "local", storage), null);
  assert.equal(readLastPortfolioIds(storage), null);
});
