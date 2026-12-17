import type { Text } from "./i18n";

/**
 * The Lab Shop demo account. It is not a real login: the credentials are printed on the sign-in
 * page, nothing leaves the browser, and the state lives in localStorage. It exists so the
 * end-to-end suite has a sign-in to test: success, a wrong password and the lock after
 * MAX_ATTEMPTS wrong tries in a row.
 */
export const DEMO_EMAIL = "tester@labshop.test";
export const DEMO_PASSWORD = "PlayRight-42";
export const MAX_ATTEMPTS = 3;

export type AccountState = { signedIn: boolean; failedAttempts: number };
export const SIGNED_OUT: AccountState = { signedIn: false, failedAttempts: 0 };

export type SignInResult =
  | { outcome: "signed-in" }
  | { outcome: "invalid"; message: Text }
  | { outcome: "wrong-password"; attemptsLeft: number }
  | { outcome: "locked" };

export function isLocked(state: AccountState): boolean {
  return state.failedAttempts >= MAX_ATTEMPTS;
}

/** One sign-in attempt. Returns the outcome and the account state to keep. */
export function signIn(
  state: AccountState,
  email: string,
  password: string,
): { result: SignInResult; state: AccountState } {
  if (isLocked(state)) return { result: { outcome: "locked" }, state };
  const cleanEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      result: {
        outcome: "invalid",
        message: {
          en: "Enter a valid email.",
          es: "Escribe un correo válido.",
        },
      },
      state,
    };
  }
  if (password === "") {
    return {
      result: {
        outcome: "invalid",
        message: { en: "Enter your password.", es: "Escribe tu contraseña." },
      },
      state,
    };
  }
  if (cleanEmail === DEMO_EMAIL && password === DEMO_PASSWORD) {
    return {
      result: { outcome: "signed-in" },
      state: { signedIn: true, failedAttempts: 0 },
    };
  }
  const next = { signedIn: false, failedAttempts: state.failedAttempts + 1 };
  return isLocked(next)
    ? { result: { outcome: "locked" }, state: next }
    : {
        result: {
          outcome: "wrong-password",
          attemptsLeft: MAX_ATTEMPTS - next.failedAttempts,
        },
        state: next,
      };
}

export function parseAccount(raw: string | null): AccountState {
  try {
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (
      value &&
      typeof value === "object" &&
      typeof (value as AccountState).signedIn === "boolean" &&
      Number.isInteger((value as AccountState).failedAttempts) &&
      (value as AccountState).failedAttempts >= 0
    ) {
      return {
        signedIn: (value as AccountState).signedIn,
        failedAttempts: Math.min(
          (value as AccountState).failedAttempts,
          MAX_ATTEMPTS,
        ),
      };
    }
  } catch {
    // fall through
  }
  return SIGNED_OUT;
}
