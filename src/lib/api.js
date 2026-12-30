// All application APIs live on the Express server, proxied via /api/proxy so
// Better Auth cookies stay same-origin. Requests also carry a Better Auth JWT
// (Authorization: Bearer) which Express verifies against the JWKS.
import { getAccessToken, clearAccessToken } from "./auth-client";

export const API_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";
const proxyUrl = (path) => `/api/proxy${path.startsWith("/") ? path : `/${path}`}`;

export async function apiFetch(path, options = {}) {
  const token = await getAccessToken();
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  let res = await fetch(proxyUrl(path), { credentials: "include", headers, ...options });
  if (res.status === 401 && token) {
    clearAccessToken();
    const fresh = await getAccessToken(true);
    if (fresh) {
      headers.Authorization = `Bearer ${fresh}`;
      res = await fetch(proxyUrl(path), { credentials: "include", headers, ...options });
    }
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || json?.success === false) throw new Error(json?.message || `Request failed (${res.status})`);
  return json?.data;
}

export const api = {
  get: (path) => apiFetch(path),
  post: (path, body) => apiFetch(path, { method: "POST", body: JSON.stringify(body || {}) }),
  put: (path, body) => apiFetch(path, { method: "PUT", body: JSON.stringify(body || {}) }),
  patch: (path, body) => apiFetch(path, { method: "PATCH", body: JSON.stringify(body || {}) }),
  delete: (path) => apiFetch(path, { method: "DELETE" }),
};

export async function uploadImage(file) {
  const form = new FormData();
  form.append("image", file);
  return apiFetch("/api/upload/image", { method: "POST", body: form });
}

export const formatMoney = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(n) || 0);
export const formatDate = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "-");
export const dashboardForRole = (role) => (role === "admin" ? "/admin/dashboard" : role === "operator" ? "/operator/dashboard" : "/dashboard");
export const TIME_SLOTS = ["08:00 - 10:00", "10:00 - 12:00", "12:00 - 14:00", "14:00 - 16:00", "16:00 - 18:00"];
