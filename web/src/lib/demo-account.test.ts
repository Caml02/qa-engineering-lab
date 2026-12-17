import { describe, expect, it } from "vitest";
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  MAX_ATTEMPTS,
  SIGNED_OUT,
  parseAccount,
  signIn,
} from "./demo-account";

describe("Lab Shop demo account", () => {
  it("signs in with the demo credentials, ignoring email case and spaces", () => {
    const { result, state } = signIn(
      SIGNED_OUT,
      `  ${DEMO_EMAIL.toUpperCase()} `,
      DEMO_PASSWORD,
    );
    expect(result).toEqual({ outcome: "signed-in" });
    expect(state).toEqual({ signedIn: true, failedAttempts: 0 });
  });

  it("counts wrong passwords and locks after the third", () => {
    let state = SIGNED_OUT;
    const outcomes = [];
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const attempt = signIn(state, DEMO_EMAIL, "wrong");
      outcomes.push(attempt.result);
      state = attempt.state;
    }
    expect(outcomes).toEqual([
      { outcome: "wrong-password", attemptsLeft: 2 },
      { outcome: "wrong-password", attemptsLeft: 1 },
      { outcome: "locked" },
    ]);
    expect(signIn(state, DEMO_EMAIL, DEMO_PASSWORD).result).toEqual({
      outcome: "locked",
    });
  });

  it("does not count a malformed email or an empty password as an attempt", () => {
    expect(signIn(SIGNED_OUT, "tester@", "x")).toMatchObject({
      result: { outcome: "invalid" },
      state: SIGNED_OUT,
    });
    expect(signIn(SIGNED_OUT, DEMO_EMAIL, "")).toMatchObject({
      result: { outcome: "invalid" },
      state: SIGNED_OUT,
    });
  });

  it("a correct sign-in clears earlier wrong tries", () => {
    const once = signIn(SIGNED_OUT, DEMO_EMAIL, "wrong").state;
    expect(signIn(once, DEMO_EMAIL, DEMO_PASSWORD).state.failedAttempts).toBe(
      0,
    );
  });

  it("reads stored state defensively", () => {
    expect(parseAccount(null)).toEqual(SIGNED_OUT);
    expect(parseAccount("{bad json")).toEqual(SIGNED_OUT);
    expect(parseAccount('{"signedIn":"yes","failedAttempts":1}')).toEqual(
      SIGNED_OUT,
    );
    expect(parseAccount('{"signedIn":false,"failedAttempts":99}')).toEqual({
      signedIn: false,
      failedAttempts: 3,
    });
  });
});
