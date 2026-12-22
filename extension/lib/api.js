// =============================================================================
// lib/api.js
// Shared API client for the service worker, popup and side panel.
// The JWT lives in chrome.storage.local and is sent as a bearer token. Passwords
// are only ever sent once, to /api/auth/login, and are never stored.
// =============================================================================

export const DEFAULT_APP_URL = "http://localhost:3000";

const KEYS = ["appUrl", "token", "user", "expiresAt"];

export class ApiError extends Error {
  constructor(message, status = 0, code = "NETWORK_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function normalizeAppUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) throw new ApiError("Enter the TrapKiller app URL.", 0, "INVALID_URL");
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  let url;
  try {
    url = new URL(withScheme);
  } catch {
    throw new ApiError("That app URL is not valid.", 0, "INVALID_URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ApiError("The app URL must start with http:// or https://.", 0, "INVALID_URL");
  }
  // Passwords and bearer tokens cross this connection. Plain HTTP is only
  // acceptable when the app is running on the same machine.
  const localHosts = ["localhost", "127.0.0.1", "[::1]", "::1"];
  if (url.protocol === "http:" && !localHosts.includes(url.hostname)) {
    throw new ApiError(
      "Use an https:// app URL. http:// is only allowed for localhost.",
      0,
      "INSECURE_URL"
    );
  }
  return url.href.replace(/\/$/, "");
}

export async function getStore() {
  const data = await chrome.storage.local.get(KEYS);
  return {
    appUrl: data.appUrl || DEFAULT_APP_URL,
    token: data.token || null,
    user: data.user || null,
    expiresAt: data.expiresAt || null,
  };
}

export async function setAppUrl(appUrl) {
  await chrome.storage.local.set({ appUrl: normalizeAppUrl(appUrl) });
}

export async function saveSession(session, appUrl) {
  await chrome.storage.local.set({
    token: session.token,
    user: session.user,
    expiresAt: session.expiresAt,
    ...(appUrl ? { appUrl: normalizeAppUrl(appUrl) } : {}),
  });
}

export async function clearSession() {
  await chrome.storage.local.remove(["token", "user", "expiresAt"]);
}

/** Returns the stored session, or null when it is missing or expired. */
export async function getSession() {
  const store = await getStore();
  if (!store.token) return null;
  if (store.expiresAt && new Date(store.expiresAt).getTime() <= Date.now() + 30_000) {
    await clearSession();
    return null;
  }
  return store;
}

async function rawRequest(appUrl, path, options = {}) {
  const { method = "GET", body, token, headers = {} } = options;
  let res;
  try {
    res = await fetch(`${appUrl.replace(/\/$/, "")}${path}`, {
      method,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(
      `Cannot reach TrapKiller at ${appUrl}. Is the app running?`,
      0,
      "NETWORK_ERROR"
    );
  }

  let text = "";
  try {
    text = await res.text();
  } catch {
    text = "";
  }
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const message =
      (data && data.error && data.error.message) ||
      `TrapKiller returned ${res.status}. Try again in a moment.`;
    const code = (data && data.error && data.error.code) || "REQUEST_FAILED";
    throw new ApiError(message, res.status, code);
  }
  return data;
}

export async function request(path, options = {}) {
  const store = await getSession();
  const appUrl = options.appUrl || store?.appUrl || (await getStore()).appUrl;
  const token = options.token !== undefined ? options.token : store?.token;

  try {
    return await rawRequest(appUrl, path, { ...options, token });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      await clearSession();
    }
    throw err;
  }
}

export async function connectWithCode(code, appUrl) {
  const normalized = normalizeAppUrl(appUrl);
  const cleaned = String(code || "").replace(/[^a-z0-9]/gi, "").toUpperCase();
  if (!/^[A-Z2-9]{8}$/.test(cleaned)) {
    throw new ApiError("Enter the 8-character connection code.", 0, "INVALID_CODE");
  }
  const session = await rawRequest(normalized, "/api/auth/pair", {
    method: "POST",
    body: { code: cleaned },
  });
  await saveSession(session, normalized);
  return session;
}

export async function signInWithPassword(email, password, appUrl) {
  const normalized = normalizeAppUrl(appUrl);
  const session = await rawRequest(normalized, "/api/auth/login", {
    method: "POST",
    body: { email: String(email || "").trim(), password: String(password || "") },
  });
  await saveSession(session, normalized);
  return session;
}

export async function listSubscriptions() {
  const data = await request("/api/subscriptions");
  return (data && data.subscriptions) || [];
}

export async function addSubscription(input) {
  const data = await request("/api/subscriptions", {
    method: "POST",
    body: { ...input, source: "extension" },
  });
  return data.subscription;
}

export async function removeSubscription(id) {
  return request(`/api/subscriptions/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function markCancelled(id) {
  return request(`/api/subscriptions/${encodeURIComponent(id)}`, { method: "PATCH", body: { status: "cancelled" } });
}

/** Sends button names only, and only after the person pressed "Send these names". */
export async function suggestButton(names) {
  return request("/api/agent/suggest", { method: "POST", body: { names } });
}
