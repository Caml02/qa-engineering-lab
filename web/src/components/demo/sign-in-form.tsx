"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  MAX_ATTEMPTS,
  isLocked,
  type SignInResult,
} from "@/lib/demo-account";
import { L } from "@/components/site/l";
import { useLocale } from "@/components/site/use-preferences";
import { useAccount } from "./use-account";

export function SignInForm() {
  const router = useRouter();
  const { account, signIn, signOut, reset } = useAccount();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState<SignInResult | null>(null);
  const { locale } = useLocale();
  const errorId = useId();
  const locked = isLocked(account);

  if (account.signedIn) {
    return (
      <div className="flex max-w-md flex-col gap-4 rounded-xl border bg-card p-6">
        <p role="status">
          <L
            en={`Signed in as ${DEMO_EMAIL}.`}
            es={`Sesión iniciada como ${DEMO_EMAIL}.`}
          />
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/demo/">
              <L en="Back to the shop" es="Volver a la tienda" />
            </Link>
          </Button>
          <Button variant="outline" onClick={signOut}>
            <L en="Sign out" es="Cerrar sesión" />
          </Button>
        </div>
      </div>
    );
  }

  const error =
    result?.outcome === "invalid"
      ? result.message
      : result?.outcome === "wrong-password"
        ? result.attemptsLeft === 1
          ? {
              en: "Wrong email or password. 1 try left before sign-in locks.",
              es: "Correo o contraseña incorrectos. Queda 1 intento antes de bloquear.",
            }
          : {
              en: `Wrong email or password. ${result.attemptsLeft} tries left before sign-in locks.`,
              es: `Correo o contraseña incorrectos. Quedan ${result.attemptsLeft} intentos antes de bloquear.`,
            }
        : null;

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_18rem]">
      <form
        noValidate
        aria-label={locale === "es" ? "Iniciar sesión" : "Sign in"}
        className="flex max-w-md flex-col gap-4 rounded-xl border bg-card p-6"
        onSubmit={(event) => {
          event.preventDefault();
          const outcome = signIn(email, password);
          setResult(outcome);
          if (outcome.outcome === "signed-in") router.push("/demo/");
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sign-in-email" className="text-sm font-medium">
            <L en="Email" es="Correo" />
          </label>
          <input
            id="sign-in-email"
            type="email"
            autoComplete="username"
            value={email}
            disabled={locked}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => setEmail(event.target.value)}
            className="h-9 rounded-md border bg-background px-3 text-sm disabled:opacity-60 aria-invalid:border-destructive"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sign-in-password" className="text-sm font-medium">
            <L en="Password" es="Contraseña" />
          </label>
          <input
            id="sign-in-password"
            type="password"
            autoComplete="current-password"
            value={password}
            disabled={locked}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => setPassword(event.target.value)}
            className="h-9 rounded-md border bg-background px-3 text-sm disabled:opacity-60 aria-invalid:border-destructive"
          />
        </div>
        {locked ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-md border border-destructive/50 p-3 text-sm"
          >
            <p>
              <L
                en={`Sign-in is locked after ${MAX_ATTEMPTS} wrong passwords in a row.`}
                es={`El inicio de sesión se bloqueó tras ${MAX_ATTEMPTS} contraseñas incorrectas seguidas.`}
              />
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                reset();
                setResult(null);
              }}
            >
              <L en="Reset the demo lock" es="Quitar el bloqueo de la demo" />
            </Button>
          </div>
        ) : error ? (
          <p id={errorId} role="alert" className="text-sm text-destructive">
            <L {...error} />
          </p>
        ) : null}
        <Button type="submit" disabled={locked}>
          <L en="Sign in" es="Iniciar sesión" />
        </Button>
      </form>
      <aside
        aria-labelledby="demo-account-title"
        className="h-fit rounded-xl border border-dashed p-4 text-sm"
      >
        <h2
          id="demo-account-title"
          className="flex items-center gap-2 font-medium"
        >
          <KeyRound className="size-4 text-brand" aria-hidden="true" />
          <L en="Demo account" es="Cuenta de demostración" />
        </h2>
        <p className="mt-2 text-muted-foreground">
          <L
            en="Not a real account. Use these to sign in; nothing leaves your browser."
            es="No es una cuenta real. Úsala para entrar; nada sale de tu navegador."
          />
        </p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-xs">
          <dt className="text-muted-foreground">
            <L en="Email" es="Correo" />
          </dt>
          <dd data-testid="demo-email">{DEMO_EMAIL}</dd>
          <dt className="text-muted-foreground">
            <L en="Password" es="Contraseña" />
          </dt>
          <dd data-testid="demo-password">{DEMO_PASSWORD}</dd>
        </dl>
      </aside>
    </div>
  );
}
