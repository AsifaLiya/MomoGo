import { getApiBaseUrl } from "./runtime-config";

const isLocalhost =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

type ApiResponse<T> = T & { message?: string };

export const apiRequest = async <T = Record<string, JsonValue>>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  const apiBaseUrl = getApiBaseUrl();

  if (!apiBaseUrl && typeof window !== "undefined" && !isLocalhost) {
    throw new Error(
      "API base URL is not configured. Set VITE_API_URL or window.__MOMOGO_CONFIG__.apiUrl before using this frontend."
    );
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = data?.message || "Request failed";
    throw new Error(message);
  }

  return data as ApiResponse<T>;
};
