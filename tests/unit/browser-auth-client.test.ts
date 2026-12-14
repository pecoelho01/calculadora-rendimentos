import test from "node:test";
import assert from "node:assert/strict";
import { runBrowserAuthMutation } from "../../src/lib/auth/browser-auth";
import { createBrowserAuthClient } from "../../src/lib/auth/browser-auth-client";

type Result = { data: { session: unknown }; error: unknown };
type Listener = () => void;

const sessionError = new Error("renovação falhou");

function setUpBrowserGlobals() {
  const listeners: Record<string, Listener[]> = {};
  let lockHeld = false;
  const document = {
    visibilityState: "visible",
    addEventListener: () => {},
  };
  const window = {
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setInterval: () => 0,
    addEventListener(name: string, listener: Listener) {
      (listeners[name] ??= []).push(listener);
    },
  };
  const navigator = {
    locks: {
      async request(
        _name: string,
        _options: unknown,
        callback: (lock: object | null) => Promise<unknown>,
      ) {
        if (lockHeld) return callback(null);
        lockHeld = true;
        try {
          return await callback({});
        } finally {
          lockHeld = false;
        }
      },
    },
  };
  for (const [name, value] of Object.entries({ window, document, navigator }))
    Object.defineProperty(globalThis, name, {
      value,
      configurable: true,
      writable: true,
    });
  return { fireFocus: () => listeners.focus?.forEach((run) => run()) };
}

/** A raw SDK double whose getSession is answered by the test, one call at a time. */
function createFakeRawClient() {
  const pendingReads: Array<(result: Result) => void> = [];
  let initialized = false;
  const raw = {
    async initialize() {
      initialized = true;
      return { error: null };
    },
    async stopAutoRefresh() {},
    getSession() {
      if (!initialized)
        return Promise.resolve({ data: { session: null }, error: null });
      return new Promise<Result>((resolve) => pendingReads.push(resolve));
    },
    onAuthStateChange(listener: (event: string, session: unknown) => void) {
      queueMicrotask(() => listener("INITIAL_SESSION", null));
      return { data: { subscription: { unsubscribe() {} } } };
    },
  };
  return { raw, pendingReads };
}

async function createClient() {
  const browser = setUpBrowserGlobals();
  const fake = createFakeRawClient();
  const client = createBrowserAuthClient(
    "https://exemplo.supabase.co",
    "chave-publica",
    () => fake.raw as never,
  );
  return { ...browser, ...fake, client };
}

async function settle() {
  for (let turn = 0; turn < 20; turn++) await new Promise(setImmediate);
}

// The first getSession call is the one made by initialize(); answer it.
async function answerInitialization(pendingReads: Array<(r: Result) => void>) {
  await settle();
  pendingReads.shift()?.({ data: { session: null }, error: null });
  await settle();
}

const failure: Result = { data: { session: null }, error: sessionError };
const empty: Result = { data: { session: null }, error: null };

test("restoreSession junta-se à restauração antecipada pendente", async () => {
  const { client, pendingReads } = await createClient();
  const warm = client.warmSession();
  const restore = client.restoreSession();
  await answerInitialization(pendingReads);
  pendingReads.shift()?.(empty);
  assert.equal(await restore, await warm);
  assert.equal(pendingReads.length, 0);
});

test("falha do arranque antecipado é devolvida uma única vez", async () => {
  const { client, pendingReads } = await createClient();
  const warm = client.warmSession();
  await answerInitialization(pendingReads);
  pendingReads.shift()?.(failure);
  assert.equal((await warm).error, sessionError);

  assert.equal((await client.restoreSession()).error, sessionError);

  const secondRestore = client.restoreSession();
  await settle();
  pendingReads.shift()?.(empty);
  assert.equal((await secondRestore).error, null);
});

test("não guarda a falha quando restoreSession se juntou ou iniciou a leitura", async () => {
  const { client, pendingReads } = await createClient();

  const warm = client.warmSession();
  const joined = client.restoreSession();
  await answerInitialization(pendingReads);
  pendingReads.shift()?.(failure);
  assert.equal((await joined).error, sessionError);
  await warm;
  const afterJoined = client.restoreSession();
  await settle();
  pendingReads.shift()?.(empty);
  assert.equal((await afterJoined).error, null);

  const started = client.restoreSession();
  await settle();
  pendingReads.shift()?.(failure);
  assert.equal((await started).error, sessionError);
  const afterStarted = client.restoreSession();
  await settle();
  pendingReads.shift()?.(empty);
  assert.equal((await afterStarted).error, null);
});

test("refresh em segundo plano só corre depois do primeiro restauro reportado", async () => {
  const { client, pendingReads, fireFocus } = await createClient();
  const warm = client.warmSession();
  await answerInitialization(pendingReads);
  pendingReads.shift()?.(empty);
  await warm;

  // The warm-up finished, but the effect has not restored yet.
  fireFocus();
  await settle();
  assert.equal(pendingReads.length, 0, "refresh não deve ler a sessão");

  const restore = client.restoreSession();
  await settle();
  pendingReads.shift()?.(empty);
  await restore;
  fireFocus();
  await settle();
  assert.equal(pendingReads.length, 1, "refresh corre depois do restauro");
  pendingReads.shift()?.(empty);
});

test("falha de renovação vinda de initialize() chega uma vez ao restoreSession", async () => {
  const { client, pendingReads } = await createClient();
  const warm = client.warmSession();
  await settle();
  // initialize() reads first; its failure is the real "initial.error" path.
  pendingReads.shift()?.(failure);
  await settle();
  assert.equal((await warm).error, sessionError);
  assert.equal(pendingReads.length, 0, "a falha não exige nova leitura");

  assert.equal((await client.restoreSession()).error, sessionError);

  const next = client.restoreSession();
  await settle();
  pendingReads.shift()?.(empty);
  assert.equal((await next).error, null);
});

test("restoreSession ocupado rejeita, ativa o refresh e não guarda falha", async () => {
  const { client, pendingReads, fireFocus } = await createClient();
  const warm = client.warmSession();
  await answerInitialization(pendingReads);
  pendingReads.shift()?.(empty);
  await warm;

  let release: () => void = () => {};
  const otherMutation = runBrowserAuthMutation(
    () => new Promise<void>((resolve) => (release = resolve)),
  );
  await assert.rejects(client.restoreSession(), /pedido de conta em curso/);
  release();
  await otherMutation;

  fireFocus();
  await settle();
  assert.equal(
    pendingReads.length,
    1,
    "refresh ativo após o restauro rejeitado",
  );
  pendingReads.shift()?.(failure);
  await settle();

  const next = client.restoreSession();
  await settle();
  pendingReads.shift()?.(empty);
  assert.equal((await next).error, null);
});

test("segundo warmSession reutiliza o pendente sem marcar junção", async () => {
  const { client, pendingReads } = await createClient();
  const first = client.warmSession();
  const second = client.warmSession();
  assert.equal(second, first);
  await answerInitialization(pendingReads);
  pendingReads.shift()?.(failure);
  await first;

  // Not joined, so the failure was kept for the effect.
  assert.equal((await client.restoreSession()).error, sessionError);
});
