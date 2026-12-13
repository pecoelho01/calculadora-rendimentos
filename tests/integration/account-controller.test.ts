import test from "node:test";
import assert from "node:assert/strict";
import {
  createAccountHandler,
  type AccountSession,
} from "../../src/server/account/account.controller";

type Deferred<Value> = {
  promise: Promise<Value>;
  resolve: (value: Value) => void;
  reject: (reason: unknown) => void;
};

function defer<Value>(): Deferred<Value> {
  let resolve!: (value: Value) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<Value>((promiseResolve, promiseReject) => {
    resolve = promiseResolve;
    reject = promiseReject;
  });

  return { promise, resolve, reject };
}

function request(method: "GET" | "POST" = "GET") {
  return new Request("http://localhost/api/account", {
    method,
    headers: { Authorization: "Bearer valid" },
    ...(method === "POST" ? { body: JSON.stringify({ changes: [] }) } : {}),
  });
}

type FakeService = Partial<
  Record<keyof AccountSession["service"], () => Promise<unknown> | unknown>
>;

function sessionWith(
  authenticate: AccountSession["authenticate"],
  service: FakeService,
): AccountSession {
  return { authenticate, service: service as AccountSession["service"] };
}

const snapshot = { version: 1, portfolios: [] };

test("GET inicia autenticação e leitura em simultâneo", async () => {
  const authentication = defer<{ id: string } | null>();
  const read = defer<unknown>();
  const started: string[] = [];
  const handle = createAccountHandler(() =>
    sessionWith(
      () => {
        started.push("auth");
        return authentication.promise;
      },
      {
        snapshot: () => {
          started.push("snapshot");
          return read.promise;
        },
      },
    ),
  );

  const pending = handle(request());
  await new Promise((resolve) => setImmediate(resolve));
  // Nenhuma das duas terminou, mas ambas já arrancaram.
  assert.deepEqual(started.sort(), ["auth", "snapshot"]);

  read.resolve(snapshot);
  authentication.resolve({ id: "u" });
  const response = await pending;
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), snapshot);
  assert.match(response.headers.get("server-timing") ?? "", /auth;dur=/);
  assert.match(
    response.headers.get("server-timing") ?? "",
    /account_read;dur=/,
  );
});

test("GET falhado na autenticação devolve 401 mesmo com leitura bem-sucedida", async () => {
  const handle = createAccountHandler(() =>
    sessionWith(async () => null, { snapshot: async () => snapshot }),
  );

  const response = await handle(request());
  assert.equal(response.status, 401);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(await response.json(), {
    error: "A sessão expirou. Inicia sessão novamente.",
  });
});

test("GET com autenticação falhada e leitura rejeitada devolve 401 sem rejeição não tratada", async () => {
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => unhandled.push(reason);
  process.on("unhandledRejection", onUnhandled);
  try {
    const authentication = defer<{ id: string } | null>();
    const handle = createAccountHandler(() =>
      sessionWith(() => authentication.promise, {
        snapshot: async () => {
          throw new Error("falha na leitura");
        },
      }),
    );

    const pending = handle(request());
    // A leitura rejeita enquanto a autenticação ainda está pendente.
    await new Promise((resolve) => setTimeout(resolve, 10));
    authentication.resolve(null);
    const response = await pending;
    await new Promise((resolve) => setTimeout(resolve, 10));

    assert.equal(response.status, 401);
    assert.deepEqual(unhandled, []);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});

test("GET com autenticação válida e leitura rejeitada devolve 503", async () => {
  const handle = createAccountHandler(() =>
    sessionWith(async () => ({ id: "u" }), {
      snapshot: async () => {
        throw new Error("falha na leitura");
      },
    }),
  );

  assert.equal((await handle(request())).status, 503);
});

test("POST só aplica alterações depois de autenticar", async () => {
  const authentication = defer<{ id: string } | null>();
  const events: string[] = [];
  const handle = createAccountHandler(() =>
    sessionWith(
      () => {
        events.push("auth");
        return authentication.promise;
      },
      {
        apply: async () => {
          events.push("apply");
          return snapshot;
        },
        snapshot: async () => {
          events.push("snapshot");
          return snapshot;
        },
      },
    ),
  );

  const pending = handle(request("POST"));
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(events, ["auth"]);

  authentication.resolve({ id: "u" });
  assert.equal((await pending).status, 200);
  assert.deepEqual(events, ["auth", "apply"]);

  const rejected = createAccountHandler(() =>
    sessionWith(async () => null, {
      apply: async () => assert.fail("não deve escrever sem autenticação"),
    }),
  );
  assert.equal((await rejected(request("POST"))).status, 401);
});
