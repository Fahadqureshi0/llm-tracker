import { useState } from "react";
import { supabase } from "../supabase";
import ThemeToggle from "../components/ThemeToggle";

const titles = {
  signin: "Welcome back",
  signup: "Create your account",
  forgot: "Reset your password",
};

export default function Login() {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function switchMode(next) {
    setMode(next);
    setError("");
    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
    } else if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else if (!data.session) setMessage("Check your email to confirm your account, then sign in.");
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/reset-password",
      });
      if (error) setError(error.message);
      else setMessage("If an account exists for this email, a reset link is on its way.");
    }
    setBusy(false);
  }

  return (
    <div className="min-h-screen grid place-items-center p-5 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 font-semibold text-xl mb-8">
          <span className="w-8 h-8 rounded-lg bg-accent text-accent-ink grid place-items-center">M</span>
          LLM Meter
        </div>

        <form onSubmit={handleSubmit} className="card p-6">
          <h1 className="text-xl font-semibold">{titles[mode]}</h1>
          <p className="text-sm text-muted mt-1 mb-5">
            {mode === "forgot"
              ? "Enter your email and we will send you a link to choose a new password."
              : "Track the cost and speed of every model call."}
          </p>

          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input mb-4"
          />

          {mode !== "forgot" && (
            <>
              <div className="flex justify-between items-baseline">
                <label className="label" htmlFor="password">Password</label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-xs text-accent hover:underline mb-1"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input mb-4"
              />
            </>
          )}

          {error && <p className="text-bad text-sm mb-3">{error}</p>}
          {message && <p className="text-cost text-sm mb-3">{message}</p>}

          <button disabled={busy} className="btn btn-primary w-full">
            {busy
              ? "Please wait..."
              : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
          </button>
        </form>

        <p className="text-sm text-muted text-center mt-5">
          {mode === "signin" ? (
            <>New here? <button onClick={() => switchMode("signup")} className="text-accent hover:underline">Create an account</button></>
          ) : (
            <>Back to <button onClick={() => switchMode("signin")} className="text-accent hover:underline">sign in</button></>
          )}
        </p>
      </div>
    </div>
  );
}