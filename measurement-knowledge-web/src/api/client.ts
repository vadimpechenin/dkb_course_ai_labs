import axios, { AxiosError } from "axios";

import type { ApiErrorBody } from "../types/common";

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";

const TOKEN_STORAGE_KEY = "mk_access_token";

export const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setStoredToken = (token: string | null): void => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // хранилище недоступно — сессия живёт только до перезагрузки страницы
  }
};

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const healthURL = `${baseURL.replace(/\/api\/?$/, "")}/health`;

export const checkHealth = async (): Promise<boolean> => {
  try {
    const response = await axios.get<{ status: string }>(healthURL, {
      timeout: 5000,
    });
    return response.data.status === "ok";
  } catch {
    return false;
  }
};

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    const body = error.response?.data as ApiErrorBody | undefined;
    if (typeof body?.detail === "string") {
      return body.detail;
    }
    if (error.code === "ECONNABORTED") {
      return "Превышено время ожидания ответа backend";
    }
    if (!error.response) {
      return "Нет связи с backend. Проверьте, что сервер запущен";
    }
    return `Ошибка запроса (${error.response.status})`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Неизвестная ошибка";
};
