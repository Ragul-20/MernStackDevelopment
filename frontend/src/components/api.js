
import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

if (!apiUrl) {
    throw new Error("VITE_API_URL is not configured.");
}

const API = axios.create({
    baseURL: apiUrl,
    headers: {
        "Content-Type": "application/json"
    }
});
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token && !config.headers.Authorization) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

API.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || "";

        const isAuthRequest =
            requestUrl.includes("/auth/login") ||
            requestUrl.includes("/auth/register");

        if (status === 401 && !isAuthRequest) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            if (
                window.location.pathname !== "/" &&
                window.location.pathname !== "/register"
            ) {
                window.location.assign("/");
            }
        }

        return Promise.reject(error);
    }
);

export default API;
