import { saveToken, clearToken, getToken } from "../api/api";

const USER_KEY = "auth-username";

export function saveSession(token: string, username: string) {
    saveToken(token);      
    localStorage.setItem(USER_KEY, username);
}

export function logout() {
    clearToken();                  
    localStorage.removeItem(USER_KEY);
}

export function currentUser(): string | null {
    const username = localStorage.getItem(USER_KEY);
    return username && getToken() ? username : null;
}
