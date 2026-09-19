export const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://matchpoint-backend-v286.onrender.com";


const TOKEN_KEY = "matchpoint_access_token";

export const AUTH_SESSION_EXPIRED_EVENT = "matchpoint:session-expired";


export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}


export function clearAccessToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
}


export async function authFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = getAccessToken();

  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set(
      "Authorization",
      `Bearer ${token}`
    );
  }

  const response = await fetch(
    `${API_URL}${path}`,
    {
      ...options,
      headers,
    }
  );

  // A response from a previous login must not affect the current session.
  if (token !== getAccessToken()) {
    throw new Error("Session changed while the request was in progress");
  }

  if (response.status === 401) {
    clearAccessToken();
  }

  return response;
}


export async function parseApiResponse<T>(
  response: Response
): Promise<T> {
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const data = await response.json();

      if (data?.detail) {
        if (typeof data.detail === "string") {
          message = data.detail;
        } else {
          message = JSON.stringify(data.detail);
        }
      }
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
