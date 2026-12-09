import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/+$/, "")
    : "";

if (!apiUrl) {
    console.warn("VITE_API_URL is not defined in environment variables.");
}

const API = axios.create({
    baseURL: apiUrl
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
            requestUrl.includes("/api/auth/login") ||
            requestUrl.includes("/api/auth/register");

        if (status === 401 && !isAuthRequest) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            if (window.location.pathname !== "/" && window.location.pathname !== "/register") {
                window.location.assign("/");
            }
        }

        return Promise.reject(error);
    }
);

export default API;
