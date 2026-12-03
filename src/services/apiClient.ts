import axios, { AxiosError } from "axios";
import type { ApiErrorDetail, ApiErrorResponse } from "@/types/order";

const TOKEN_STORAGE_KEY = "suduai_erp_token";

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "")
  .trim()
  .replace(/\/+$/, "");
const apiBaseUrl = rawBaseUrl ? `${rawBaseUrl}/api` : "/api";

export interface NormalizedApiError {
  status: number | null;
  message: string;
  details: ApiErrorDetail[];
  isNetworkError: boolean;
}

let onUnauthorizedCallback: (() => void) | null = null;

export const registerUnauthorizedHandler = (handler: () => void): void => {
  onUnauthorizedCallback = handler;
};

export const getStoredToken = (): string | null => {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setStoredToken = (token: string | null): void => {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status ?? null;
    const requestUrl = error.config?.url ?? "";
    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/me");

    if (status === 401 && !isAuthEndpoint && onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }

    return Promise.reject(error);
  },
);

export const normalizeApiError = (error: unknown): NormalizedApiError => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const status = error.response?.status ?? null;
    const payload = error.response?.data;

    if (!error.response) {
      return {
        status: null,
        message:
          "Unable to reach the ERP server. Please verify the backend API is running.",
        details: [],
        isNetworkError: true,
      };
    }

    const details = Array.isArray(payload?.details) ? payload.details : [];
    const message =
      payload?.message ||
      (status === 401
        ? "Your session has expired. Please sign in again."
        : status === 404
          ? "The requested resource could not be found."
          : status === 429
            ? "Too many requests. Please wait a moment and try again."
            : "An unexpected server error occurred.");

    return {
      status,
      message,
      details,
      isNetworkError: false,
    };
  }

  if (error instanceof Error) {
    return {
      status: null,
      message: error.message,
      details: [],
      isNetworkError: false,
    };
  }

  return {
    status: null,
    message: "An unexpected error occurred.",
    details: [],
    isNetworkError: false,
  };
};
