import keycloak from "./keycloak";

export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:9090";
const API_PREFIX = "/api/v1";

async function getAuthHeader(): Promise<Record<string, string>> {
  if (!keycloak.authenticated) return {};
  try {
    await keycloak.updateToken(60);
  } catch {
    localStorage.setItem('post_login_redirect', window.location.pathname + window.location.search);
    keycloak.login({ redirectUri: window.location.origin + '/login' });
    return {};
  }
  return keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {};
}

async function request(method: string, path: string, body?: unknown, isFormData = false): Promise<Response> {
  const authHeader = await getAuthHeader();
  const headers: Record<string, string> = {
    ...authHeader,
  };
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const normalizedPath = path.startsWith(API_PREFIX) ? path : `${API_PREFIX}${path.replace(/^\/api/, '')}`;
  const res = await fetch(`${BASE_URL}${normalizedPath}`, {
    method,
    headers,
    body: isFormData ? (body as FormData) : (body !== undefined ? JSON.stringify(body) : undefined),
  });

  if (res.status === 401) {
    localStorage.setItem('post_login_redirect', window.location.pathname + window.location.search);
    keycloak.login({ redirectUri: window.location.origin + '/login' });
  }

  return res;
}

export const api = {
  get: (path: string) => request("GET", path),
  post: (path: string, body?: unknown, isFormData = false) => request("POST", path, body, isFormData),
  put: (path: string, body?: unknown) => request("PUT", path, body),
  patch: (path: string, body?: unknown) => request("PATCH", path, body),
  delete: (path: string) => request("DELETE", path),
};
