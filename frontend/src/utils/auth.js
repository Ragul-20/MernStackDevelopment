import { jwtDecode } from "jwt-decode";
import API from "../components/api";

const TOKEN_KEY = "token";
const USER_KEY = "user";

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
    try {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        localStorage.removeItem(USER_KEY);
        return null;
    }
}

export function setAuthSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
}

export function clearAuthSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

export function getDecodedToken() {
    const token = getToken();
    if (!token) {
        return null;
    }

    try {
        const decoded = jwtDecode(token);
        if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
            clearAuthSession();
            return null;
        }
        return decoded;
    } catch {
        clearAuthSession();
        return null;
    }
}

export async function performLogout(navigate) {
    try {
        await API.post("/api/auth/logout");
    } catch {
        // Ignore network errors during stateless logout
    } finally {
        clearAuthSession();
        if (navigate) {
            navigate("/", { replace: true });
        }
    }
}
