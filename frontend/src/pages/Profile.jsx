import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { useProfile } from "../ProfileContext";
import { money } from "../format";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import ThemeToggle from "../components/ThemeToggle";

// small message under a form: green when ok, red when not
function Message({ message }) {
  if (!message.text) return null;
  const color = message.ok ? "text-cost" : "text-bad";
  return <p className={"text-sm mt-3 " + color}>{message.text}</p>;
}

function AccountSection({ user }) {
  const { profile, update } = useProfile();
  const [fullName, setFullName] = useState("");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState({ ok: true, text: "" });
  const [saving, setSaving] = useState(false);

  // fill the form when the profile loads
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setBudget(profile.monthly_budget_usd ?? "");
    }
  }, [profile]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage({ ok: true, text: "" });

    try {
      await update({
        full_name: fullName.trim() || null,
        monthly_budget_usd: budget === "" ? null : Number(budget),
      });
      setMessage({ ok: true, text: "Saved." });
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    }
    setSaving(false);
  }

  const initial = (fullName || user.email || "?")[0].toUpperCase();

  return (
    <Panel title="Account">
      <div className="flex items-center gap-3 mb-5">
        <span className="w-12 h-12 rounded-full bg-accent text-accent-ink grid place-items-center text-lg font-semibold">
          {initial}
        </span>
        <div>
          <div className="font-medium">{user.email}</div>
          <div className="text-xs text-muted">
            Member since {new Date(user.created_at).toLocaleDateString()}
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input
            id="name"
            value={fullName}
            maxLength={80}
            onChange={(e) => setFullName(e.target.value)}
            className="input"
          />
        </div>

        <div>
          <label className="label" htmlFor="budget">Monthly budget (USD)</label>
          <input
            id="budget"
            type="number"
            min="0"
            step="0.01"
            placeholder="No limit"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="input"
          />
          <p className="text-xs text-muted mt-1.5">
            The dashboard shows how much of it you have used.
            {profile && (
              <> This month so far: <span className="num">{money(profile.month_spend)}</span>.</>
            )}
          </p>
        </div>

        <button disabled={saving} className="btn btn-primary">
          {saving ? "Saving..." : "Save changes"}
        </button>
        <Message message={message} />
      </form>
    </Panel>
  );
}

function AppearanceSection() {
  const { changeTheme } = useProfile();

  return (
    <Panel title="Appearance" description="Choose how LLM Meter looks. This is saved to your account.">
      <ThemeToggle onChange={changeTheme} />
    </Panel>
  );
}

function PasswordSection() {
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState({ ok: true, text: "" });
  const [saving, setSaving] = useState(false);

  async function handleChange(e) {
    e.preventDefault();

    if (newPassword !== confirm) {
      setMessage({ ok: false, text: "The two passwords do not match." });
      return;
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSaving(false);

    if (error) {
      setMessage({ ok: false, text: error.message });
    } else {
      setMessage({ ok: true, text: "Password updated." });
      setNewPassword("");
      setConfirm("");
    }
  }

  return (
    <Panel title="Change password">
      <form onSubmit={handleChange} className="space-y-4">
        <div>
          <label className="label" htmlFor="new-password">New password</label>
          <input
            id="new-password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="input"
          />
        </div>

        <div>
          <label className="label" htmlFor="confirm-password">Confirm new password</label>
          <input
            id="confirm-password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="input"
          />
        </div>

        <button disabled={saving} className="btn btn-ghost">
          {saving ? "Updating..." : "Update password"}
        </button>
        <Message message={message} />
      </form>
    </Panel>
  );
}

function DeleteSection() {
  const [confirmText, setConfirmText] = useState("");
  const [message, setMessage] = useState({ ok: false, text: "" });
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    setMessage({ ok: false, text: "" });

    try {
      await api.deleteAccount();
      await supabase.auth.signOut();
    } catch (err) {
      setMessage({ ok: false, text: err.message });
      setDeleting(false);
    }
  }

  return (
    <Panel
      title="Delete account"
      description="This permanently deletes your login, call history, API keys and settings."
    >
      <label className="label" htmlFor="delete-confirm">Type DELETE to confirm</label>
      <input
        id="delete-confirm"
        value={confirmText}
        onChange={(e) => setConfirmText(e.target.value)}
        className="input mb-3 max-w-xs"
      />
      <div>
        <button
          onClick={handleDelete}
          disabled={confirmText !== "DELETE" || deleting}
          className="btn btn-danger"
        >
          {deleting ? "Deleting..." : "Delete my account"}
        </button>
      </div>
      <Message message={message} />
    </Panel>
  );
}

export default function Profile() {
  const { session } = useAuth();

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Profile" subtitle="Your account, appearance and spending limit." />
      <AccountSection user={session.user} />
      <AppearanceSection />
      <PasswordSection />
      <DeleteSection />
    </div>
  );
}