import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import ThemeToggle from "../components/ThemeToggle";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  // the link in the email signs the user in; if there is no session the link is invalid or expired
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setHasSession(!!data.session);
      setChecking(false);
    });
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setError(error.message);
    } else {
      setDone(true);
      setTimeout(() => navigate("/"), 1500);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center p-5 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="card p-6 w-full max-w-sm">
        <h1 className="text-xl font-semibold mb-4">Choose a new password</h1>

        {checking && <p className="text-muted text-sm">Checking your link...</p>}

        {!checking && !hasSession && (
          <>
            <p className="text-sm mb-4">This reset link is invalid or has expired.</p>
            <Link to="/login" className="btn btn-primary w-full">Request a new link</Link>
          </>
        )}

        {!checking && hasSession && done && (
          <p className="text-cost text-sm">Password updated. Taking you to the dashboard...</p>
        )}

        {!checking && hasSession && !done && (
          <form onSubmit={handleSubmit}>
            <label className="label" htmlFor="pw">New password</label>
            <input id="pw" type="password" required minLength={6} autoComplete="new-password"
              value={password} onChange={(e) => setPassword(e.target.value)} className="input mb-4" />

            <label className="label" htmlFor="pw2">Confirm password</label>
            <input id="pw2" type="password" required minLength={6} autoComplete="new-password"
              value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input mb-4" />

            {error && <p className="text-bad text-sm mb-3">{error}</p>}
            <button disabled={busy} className="btn btn-primary w-full">
              {busy ? "Saving..." : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}