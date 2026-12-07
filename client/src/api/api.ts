import type {
  LoginPayload,
  LoginResponse,
  MessageResponse,
  RegisterResponse,
  Track,
} from "../types";

export const BASE_URL = "http://localhost:8000/api";
const TOKEN_KEY = "token";

export const saveToken = (token: string) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

export const getToken = (): string | null => {
  const token = localStorage.getItem(TOKEN_KEY);
  return token && token !== "undefined" && token !== "null" ? token : null;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
  }

  if (!res.ok) {
    const message =
      (data as { message?: string } | null)?.message ??
      `Ошибка запроса: ${res.status}`;
    if (res.status === 401) clearToken();
    throw new Error(message);
  }

  return data as T;
}

export const registerUser = (payload: LoginPayload) =>
  request<RegisterResponse>("/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const loginUser = (payload: LoginPayload) =>
  request<LoginResponse>("/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const fetchFavorites = () => request<Track[]>("/favorites");

export const addFavorite = (trackId: number) =>
  request<MessageResponse>("/favorites", {
    method: "POST",
    body: JSON.stringify({ trackId }),
  });

export const removeFavorite = (trackId: number) =>
  request<MessageResponse>("/favorites", {
    method: "DELETE",
    body: JSON.stringify({ trackId }),
  });

export const fetchTracks = () => request<Track[]>("/tracks");

export const updateProfile = (payload: { username?: string; password?: string }) =>
  request<LoginResponse>("/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
