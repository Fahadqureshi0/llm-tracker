import { supabase } from "./supabase";

export const API_URL = import.meta.env.VITE_API_URL;

async function request(path, options = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const res = await fetch(API_URL + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const detail = typeof err.detail === "string" ? err.detail : "Request failed";
    throw new Error(detail);
  }
  return res.json();
}

export const api = {
  models: () => request("/api/models"),
  chat: (body) => request("/api/chat", { method: "POST", body: JSON.stringify(body) }),
  benchmark: (body) => request("/api/benchmark", { method: "POST", body: JSON.stringify(body) }),
  stats: (days) => request(`/api/stats?days=${days}`),
  insights: (days) => request(`/api/insights?days=${days}`, { method: "POST" }),
  calls: (limit, offset) => request(`/api/calls?limit=${limit}&offset=${offset}`),
  keys: () => request("/api/keys"),
  createKey: (name) => request("/api/keys", { method: "POST", body: JSON.stringify({ name }) }),
  revokeKey: (id) => request(`/api/keys/${id}`, { method: "DELETE" }),
  profile: () => request("/api/profile"),
  updateProfile: (body) => request("/api/profile", { method: "PUT", body: JSON.stringify(body) }),
  deleteAccount: () => request("/api/account", { method: "DELETE" }),
};