import type { Track } from "../types";

interface AppState {
  token: string | null;
  username: string | null;
  tracks: Track[];
  favoriteIds: number[];
  currentTrackIndex: number;
  isPlaying: boolean;
}

const state: AppState = {
  token: localStorage.getItem("token"),
  username: localStorage.getItem("username"),
  tracks: [],
  favoriteIds: [],
  currentTrackIndex: 0,
  isPlaying: false,
};

export const store = {
  get: (): Readonly<AppState> => state,
  setToken(token: string, username: string) {
    state.token = token;
    state.username = username;
    localStorage.setItem("token", token);
    localStorage.setItem("username", username);
  },
  logout() {
    state.token = null;
    state.username = null;
    localStorage.removeItem("token");
    localStorage.removeItem("username");
  },
  isAuthenticated: (): boolean => !!state.token,
};
