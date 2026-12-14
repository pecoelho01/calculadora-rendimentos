"use client";
import {
  AuthClient,
  type AuthChangeEvent,
  type Session,
  type SupportedStorage,
} from "@supabase/supabase-js";
import {
  assertBrowserAuthLock,
  AUTH_BROWSER_MESSAGE,
  AUTH_BUSY_MESSAGE,
  AUTH_SESSION_MESSAGE,
  runBrowserAuthMutation,
} from "./browser-auth";

type RawAuth = InstanceType<typeof AuthClient>;

type Listener = (
  event: AuthChangeEvent,
  session: Session | null,
) => void | Promise<void>;
type AuthMethods = Pick<
  RawAuth,
  | "getSession"
  | "signInWithPassword"
  | "signUp"
  | "resetPasswordForEmail"
  | "updateUser"
  | "reauthenticate"
  | "signOut"
  | "exchangeCodeForSession"
> & {
  onAuthStateChange: (listener: Listener) => {
    data: {
      subscription: { id: string; callback: Listener; unsubscribe: () => void };
    };
  };
};

export type BrowserSupabase = {
  auth: AuthMethods;
  clearStoredSession: () => void;
  restoreSession: () => ReturnType<RawAuth["getSession"]>;
  /** Starts or shares a restore without reporting it; a failure is kept for restoreSession. */
  warmSession: () => ReturnType<RawAuth["getSession"]>;
  onSessionError: (listener: (message: string) => void) => () => void;
};

/**
 * No raw SDK client escapes this boundary. Every SDK read/write runs under AUTH_LOCK.
 *
 * @param createRawClient @internal Only for tests, to inject an SDK double.
 */
export function createBrowserAuthClient(
  url: string,
  key: string,
  createRawClient: (
    options: ConstructorParameters<typeof AuthClient>[0],
  ) => RawAuth = (options) => new AuthClient(options),
): BrowserSupabase {
  let raw: RawAuth | undefined;
  // Undefined means the SDK uses its default storage (localStorage).
  let customSessionStorage: SupportedStorage | undefined;
  let initialized = false;
  let currentSession: Session | null = null;
  let restoring: ReturnType<RawAuth["getSession"]> | undefined;
  let restoringStartedByWarmUp = false;
  let restoringWasJoined = false;
  // The warm-up's failure must survive until the effect asks: the SDK clears an
  // unrenewable session, so a later read would look signed out without error.
  let unreportedWarmUpFailure:
    Awaited<ReturnType<RawAuth["getSession"]>> | undefined;
  // Background refresh stays off until the first reported restore has finished,
  // so it can never take the lock the session effect is about to need. This
  // relies on someone calling restoreSession() (today, the session effect).
  let firstRestoreReported = false;
  const listeners = new Map<string, Listener>();
  const errorListeners = new Set<(message: string) => void>();
  const storageKey = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;
  let hidePriorSession = false;

  function notify(
    listener: Listener,
    event: AuthChangeEvent,
    session: Session | null,
  ) {
    // Never await consumer callbacks inside SDK persistence or initialization.
    try {
      void Promise.resolve(listener(event, session)).catch(() => {});
    } catch {
      /* A consumer must not interrupt the SDK's session commit. */
    }
  }
  function emit(event: AuthChangeEvent, session: Session | null) {
    currentSession = session;
    for (const listener of listeners.values()) notify(listener, event, session);
  }

  async function initialize(forCallback = false) {
    assertBrowserAuthLock();
    // Any later Auth operation supersedes a failure nobody has collected.
    unreportedWarmUpFailure = undefined;
    if (initialized) return { client: raw!, sessionError: null };
    const base = new URL(url);
    base.pathname = `${base.pathname.replace(/\/$/, "")}/`;
    // A callback must exchange its code before trying to renew an old session:
    // a rejected old refresh would otherwise erase the valid PKCE verifier.
    // Hide only session reads during bootstrap, never the actual stored record
    // or the verifier. Invalid callbacks can still restore the previous session.
    if (!raw && forCallback) {
      let persistent: Storage | undefined;
      try {
        const candidate = window.localStorage;
        const probe = `${storageKey}-probe-${crypto.randomUUID()}`;
        candidate.setItem(probe, "1");
        candidate.removeItem(probe);
        persistent = candidate;
      } catch {
        /* Match the SDK's in-memory fallback when storage is unavailable. */
      }
      const memory = new Map<string, string>();
      customSessionStorage = {
        getItem(name: string) {
          if (hidePriorSession && name === storageKey) return null;
          return persistent
            ? persistent.getItem(name)
            : (memory.get(name) ?? null);
        },
        setItem(name: string, value: string) {
          if (persistent) persistent.setItem(name, value);
          else memory.set(name, value);
        },
        removeItem(name: string) {
          if (persistent) persistent.removeItem(name);
          else memory.delete(name);
        },
      };
    }
    raw ??= createRawClient({
      url: new URL("auth/v1", base).href,
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      storageKey,
      storage: customSessionStorage,
      flowType: "pkce",
      detectSessionInUrl: false,
      persistSession: true,
      skipAutoInitialize: true,
      autoRefreshToken: false,
    });
    hidePriorSession = forCallback;
    try {
      try {
        const result = await raw.initialize();
        if (result.error) throw result.error;
      } finally {
        // autoRefreshToken:false alone does not disable SDK visibility recovery.
        await raw.stopAutoRefresh();
      }
      // Unlike the SDK's INITIAL_SESSION notification, this read exposes refresh errors.
      const initial = await raw.getSession();
      currentSession = initial.data.session;
      // Subscribe exactly once. INITIAL_SESSION itself reads/refreshes the session:
      // keep the Web Lock until that implicit read has also completed.
      await new Promise<void>((resolve) => {
        raw!.onAuthStateChange((event, session) => {
          if (event === "INITIAL_SESSION") {
            currentSession = session;
            resolve();
          } else emit(event, session);
        });
      });
      initialized = true;
      window.setInterval(() => {
        void refresh();
      }, 30_000);
      window.addEventListener("focus", refresh);
      document.addEventListener("visibilitychange", refresh);
      // A rejected old refresh must be reported by session restoration, but must
      // not prevent a fresh login from establishing a session.
      return { client: raw, sessionError: initial.error };
    } finally {
      hidePriorSession = false;
    }
  }

  function startRestore(startedByWarmUp: boolean) {
    restoringStartedByWarmUp = startedByWarmUp;
    restoringWasJoined = false;
    restoring = runBrowserAuthMutation(async () => {
      const result = await auth.getSession();
      if (!result.error) currentSession = result.data.session;
      else if (restoringStartedByWarmUp && !restoringWasJoined)
        unreportedWarmUpFailure = result;
      return result;
    }).finally(() => {
      restoring = undefined;
    });
    return restoring;
  }

  // React effect remounts share one initialization rather than fail as "busy".
  function joinCollectOrStartRestore() {
    if (restoring) {
      restoringWasJoined = true;
      unreportedWarmUpFailure = undefined;
      return restoring;
    }
    if (unreportedWarmUpFailure) {
      const failure = unreportedWarmUpFailure;
      unreportedWarmUpFailure = undefined;
      return Promise.resolve(failure);
    }
    return startRestore(false);
  }

  async function refresh() {
    if (!initialized || !firstRestoreReported) return;
    if (document.visibilityState !== "visible") return;
    try {
      // Always acquire afresh: a foreground operation's lock cannot be reused here.
      await runBrowserAuthMutation(async () => {
        const result = await auth.getSession();
        if (result.error) throw result.error;
        if (!result.data.session && currentSession) emit("SIGNED_OUT", null);
        else if (
          result.data.session?.access_token !== currentSession?.access_token
        )
          emit("TOKEN_REFRESHED", result.data.session);
      });
    } catch (error) {
      if (error instanceof Error && error.message === AUTH_BUSY_MESSAGE) return;
      const message =
        error instanceof Error && error.message === AUTH_BROWSER_MESSAGE
          ? AUTH_BROWSER_MESSAGE
          : AUTH_SESSION_MESSAGE;
      for (const listener of errorListeners) listener(message);
    }
  }

  const auth: AuthMethods = {
    getSession: async () => {
      const { client, sessionError } = await initialize();
      return sessionError
        ? { data: { session: null }, error: sessionError }
        : client.getSession();
    },
    signInWithPassword: async (...args) =>
      (await initialize()).client.signInWithPassword(...args),
    signUp: async (...args) => (await initialize()).client.signUp(...args),
    resetPasswordForEmail: async (...args) =>
      (await initialize()).client.resetPasswordForEmail(...args),
    updateUser: async (...args) =>
      (await initialize()).client.updateUser(...args),
    reauthenticate: async () => (await initialize()).client.reauthenticate(),
    signOut: async (...args) => (await initialize()).client.signOut(...args),
    exchangeCodeForSession: async (...args) =>
      (await initialize(true)).client.exchangeCodeForSession(...args),
    onAuthStateChange(listener: Listener) {
      const id = crypto.randomUUID();
      listeners.set(id, listener);
      if (initialized)
        queueMicrotask(() => {
          if (listeners.has(id))
            notify(listener, "INITIAL_SESSION", currentSession);
        });
      return {
        data: {
          subscription: {
            id,
            callback: listener,
            unsubscribe: () => {
              listeners.delete(id);
            },
          },
        },
      };
    },
  };
  return {
    auth,
    clearStoredSession() {
      assertBrowserAuthLock();
      try {
        if (customSessionStorage) customSessionStorage.removeItem(storageKey);
        else window.localStorage.removeItem(storageKey);
      } catch {
        /* Storage may be unavailable; the next refresh reconciles the session. */
      }
    },
    restoreSession() {
      const reading = joinCollectOrStartRestore();
      return reading.finally(() => {
        firstRestoreReported = true;
      });
    },
    warmSession() {
      return restoring ?? startRestore(true);
    },
    onSessionError(listener) {
      errorListeners.add(listener);
      return () => {
        errorListeners.delete(listener);
      };
    },
  };
}
