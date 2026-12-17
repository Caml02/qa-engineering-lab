import type { Metadata } from "next";
import { L } from "@/components/site/l";
import { SignInForm } from "@/components/demo/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        <L en="Sign in" es="Iniciar sesión" />
      </h1>
      <SignInForm />
    </>
  );
}
