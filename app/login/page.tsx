"use client";

import { useActionState, useState } from "react";
import { signInAction, signUpAction, type AuthResult } from "@/app/actions/auth";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, signInFormAction, signInPending] = useActionState<AuthResult, FormData>(
    signInAction,
    {}
  );
  const [signUpState, signUpFormAction, signUpPending] = useActionState<AuthResult, FormData>(
    signUpAction,
    {}
  );

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-heading font-bold text-xl mb-3">
            EV
          </div>
          <h1 className="text-3xl font-heading text-navy">Callbook</h1>
          <p className="text-muted-foreground text-sm mt-1">Energy Valves field sales</p>
        </div>

        <div className="card p-1.5 flex gap-1 mb-4">
          <button
            className={`flex-1 h-10 rounded-control text-sm font-semibold transition-colors ${
              mode === "signin" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
            onClick={() => setMode("signin")}
          >
            Sign in
          </button>
          <button
            className={`flex-1 h-10 rounded-control text-sm font-semibold transition-colors ${
              mode === "signup" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
            onClick={() => setMode("signup")}
          >
            Create account
          </button>
        </div>

        {mode === "signin" ? (
          <form action={signInFormAction} className="card p-5 space-y-3">
            <Field label="Email" name="email" type="email" autoComplete="email" />
            <Field label="Password" name="password" type="password" autoComplete="current-password" />
            {signInState.error && <p className="text-danger text-sm">{signInState.error}</p>}
            <button className="btn-primary w-full" disabled={signInPending}>
              {signInPending ? "Signing in…" : "Sign in"}
            </button>
          </form>
        ) : (
          <form action={signUpFormAction} className="card p-5 space-y-3">
            <Field label="Your name" name="displayName" type="text" autoComplete="name" />
            <Field label="Email" name="email" type="email" autoComplete="email" />
            <Field label="Password" name="password" type="password" autoComplete="new-password" />
            {signUpState.error && <p className="text-danger text-sm">{signUpState.error}</p>}
            <p className="text-xs text-muted-foreground">
              First account created becomes the admin. Everyone after waits on approval.
            </p>
            <button className="btn-primary w-full" disabled={signUpPending}>
              {signUpPending ? "Creating…" : "Create account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function Field(props: { label: string; name: string; type: string; autoComplete?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-muted-foreground">{props.label}</span>
      <input
        className="input mt-1"
        name={props.name}
        type={props.type}
        autoComplete={props.autoComplete}
        required
      />
    </label>
  );
}
