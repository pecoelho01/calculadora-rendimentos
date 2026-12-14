import test from "node:test";
import assert from "node:assert/strict";
import { hasAuthCallbackParams } from "../../src/lib/auth/auth-callback-params";
import { createEarlySessionRestore } from "../../src/lib/auth/early-session-restore";

test("detetar cada tipo de parâmetro de callback no URL ou no fragmento", () => {
  const withCallback = [
    "https://example.test/?code=abc",
    "https://example.test/?recovery=1",
    "https://example.test/?error=access_denied",
    "https://example.test/?access_token=x",
    "https://example.test/#access_token=x",
    "https://example.test/#error_description=x",
    "https://example.test/#code=abc",
    "https://example.test/#error=invalid_callback",
  ];
  for (const href of withCallback)
    assert.equal(hasAuthCallbackParams(new URL(href)), true, href);
});

test("não tratar URLs normais como callback", () => {
  const withoutCallback = [
    "https://example.test/",
    "https://example.test/?carteira=1&tab=ordens",
    "https://example.test/#secao",
  ];
  for (const href of withoutCallback)
    assert.equal(hasAuthCallbackParams(new URL(href)), false, href);
});

function createRestoreSpy(outcome: "resolve" | "reject" | "error" = "resolve") {
  const spy = {
    calls: 0,
    warmSession() {
      spy.calls++;
      if (outcome === "reject") return Promise.reject(new Error("falha"));
      const error = outcome === "error" ? new Error("falha") : null;
      return Promise.resolve({ data: { session: null }, error });
    },
  };
  return spy;
}

function startWith(
  href: string | null,
  supabase: ReturnType<typeof createRestoreSpy> | null,
) {
  const start = createEarlySessionRestore({
    getCurrentUrl: () => (href ? new URL(href) : null),
    getSupabase: () => supabase as never,
  });
  start();
  return start;
}

test("arrancar o restauro antecipado uma única vez", () => {
  const spy = createRestoreSpy();
  const start = startWith("https://example.test/", spy);
  start();
  start();
  assert.equal(spy.calls, 1);
});

test("não arrancar com callback no URL, sem cliente ou fora do browser", () => {
  const spy = createRestoreSpy();
  startWith("https://example.test/?code=abc", spy);
  startWith("https://example.test/", null);
  startWith(null, spy);
  assert.equal(spy.calls, 0);
});

test("retomar o arranque depois de um callback ignorado só se o URL mudar", () => {
  const spy = createRestoreSpy();
  let href = "https://example.test/?code=abc";
  const start = createEarlySessionRestore({
    getCurrentUrl: () => new URL(href),
    getSupabase: () => spy as never,
  });
  start();
  assert.equal(spy.calls, 0);
  href = "https://example.test/";
  start();
  assert.equal(spy.calls, 1);
});

test("engolir rejeições e resultados com erro do arranque antecipado", async () => {
  const unhandled: unknown[] = [];
  const record = (reason: unknown) => unhandled.push(reason);
  process.on("unhandledRejection", record);
  try {
    for (const outcome of ["reject", "error"] as const) {
      const spy = createRestoreSpy(outcome);
      startWith("https://example.test/", spy);
      await new Promise((resolve) => setTimeout(resolve, 20));
      assert.equal(spy.calls, 1, outcome);
    }
    assert.deepEqual(unhandled, []);
  } finally {
    process.off("unhandledRejection", record);
  }
});
