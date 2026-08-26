"use client";

import { FormEvent, useEffect, useState } from "react";
import { LoaderCircle, LogIn, UserPlus } from "lucide-react";
import { Feedback } from "@/components/Feedback";
import {
  getBrowserSupabase,
  hasBrowserSupabaseConfig,
  SUPABASE_CONFIG_ERROR
} from "@/lib/supabase/browser";
import { useRouter } from "next/navigation";

function getAuthErrorMessage(caught: unknown) {
  const message = caught instanceof Error ? caught.message : "";

  if (message === "Failed to fetch" || message.includes("NetworkError")) {
    return "Cannot reach Supabase. Confirm the project is active and the project URL is correct.";
  }

  return message || "Authentication failed.";
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const supabaseConfigured = hasBrowserSupabaseConfig();

  useEffect(() => {
    if (!supabaseConfigured) return;

    async function redirectAuthenticatedUser() {
      try {
        const supabase = getBrowserSupabase();
        const { data, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;
        if (data.session) router.replace("/profile");
      } catch (caught) {
        setError(getAuthErrorMessage(caught));
      }
    }

    redirectAuthenticatedUser();
  }, [router, supabaseConfigured]);

  function selectMode(nextMode: "sign-in" | "sign-up") {
    setMode(nextMode);
    setError("");
    setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const supabase = getBrowserSupabase();
      const result =
        mode === "sign-up"
          ? await supabase.auth.signUp({ email, password })
          : await supabase.auth.signInWithPassword({ email, password });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      if (mode === "sign-up" && !result.data.session) {
        setNotice("Check your email to finish creating the account.");
        return;
      }

      router.replace("/profile");
    } catch (caught) {
      setError(getAuthErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <div className="auth-brand">
          <div className="brand" aria-label="S-Connect">
            <span className="brand-mark" aria-hidden="true">S</span>
            <span>S-Connect</span>
          </div>
        </div>

        <section className="panel auth-panel">
          {!supabaseConfigured ? (
            <div className="stack">
              <div className="tight-stack">
                <span className="page-kicker">Configuration</span>
                <h1>Supabase setup required</h1>
              </div>
              <Feedback kind="error">{SUPABASE_CONFIG_ERROR}</Feedback>
              <div className="config-list" aria-label="Required environment variables">
                <code>NEXT_PUBLIC_SUPABASE_URL</code>
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>
              </div>
            </div>
          ) : (
            <>
              <div className="tight-stack">
                <span className="page-kicker">Student access</span>
                <h1>{mode === "sign-in" ? "Welcome back" : "Create your account"}</h1>
              </div>

              <div className="segmented" aria-label="Authentication mode">
                <button
                  className={`segment ${mode === "sign-in" ? "active" : ""}`}
                  type="button"
                  onClick={() => selectMode("sign-in")}
                  aria-pressed={mode === "sign-in"}
                >
                  Sign in
                </button>
                <button
                  className={`segment ${mode === "sign-up" ? "active" : ""}`}
                  type="button"
                  onClick={() => selectMode("sign-up")}
                  aria-pressed={mode === "sign-up"}
                >
                  Create account
                </button>
              </div>

              <form className="form" onSubmit={submit}>
                <label className="field">
                  <span className="label">Email</span>
                  <input
                    className="input"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    inputMode="email"
                    required
                  />
                </label>

                <label className="field">
                  <span className="label">Password</span>
                  <input
                    className="input"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                    minLength={6}
                    required
                  />
                </label>

                {error ? <Feedback kind="error">{error}</Feedback> : null}
                {notice ? <Feedback kind="success">{notice}</Feedback> : null}

                <button className="button full" type="submit" disabled={loading}>
                  {loading ? (
                    <LoaderCircle className="spin" aria-hidden="true" size={18} />
                  ) : mode === "sign-in" ? (
                    <LogIn aria-hidden="true" size={18} />
                  ) : (
                    <UserPlus aria-hidden="true" size={18} />
                  )}
                  <span>
                    {loading ? "Please wait" : mode === "sign-in" ? "Sign in" : "Create account"}
                  </span>
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
