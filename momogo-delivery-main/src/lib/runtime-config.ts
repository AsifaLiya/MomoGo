type RuntimeConfig = {
  apiUrl?: string;
};

const normalizeUrl = (value?: string) => value?.trim().replace(/\/+$/, "") ?? "";

const getRuntimeConfig = (): RuntimeConfig => {
  if (typeof window === "undefined") {
    return {};
  }

  return window.__MOMOGO_CONFIG__ ?? {};
};

export const getApiBaseUrl = () => {
  const runtimeApiUrl = normalizeUrl(getRuntimeConfig().apiUrl);
  if (runtimeApiUrl) {
    return runtimeApiUrl;
  }

  return normalizeUrl(import.meta.env.VITE_API_URL);
};
