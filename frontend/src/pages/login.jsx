import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import API from "../components/api";
import { getDecodedToken, setAuthSession } from "../utils/auth";

function Login() {
    const navigate = useNavigate();
    const [formdata, setFormdata] = useState({ email: "", password: "" });
    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const decoded = getDecodedToken();
        if (decoded?.role === "admin") {
            navigate("/admin/dashboard", { replace: true });
        } else if (decoded?.role === "user") {
            navigate("/dashboard", { replace: true });
        }
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage("");
        setLoading(true);

        try {
            const response = await API.post("/auth/login", formdata);
            if (response.data.success === true && response.data.token) {
                setAuthSession(response.data.token, response.data.user);
                const decoded = jwtDecode(response.data.token);

                if (decoded.role === "user") {
                    navigate("/dashboard", { state: response.data.user, replace: true });
                } else if (decoded.role === "admin") {
                    navigate("/admin/dashboard", { state: response.data.user, replace: true });
                } else {
                    setErrorMessage("Invalid user role.");
                }
            } else {
                setErrorMessage(response.data.message || "Login failed.");
            }
        } catch (error) {
            setErrorMessage(
                error.response?.data?.message || "Unable to sign in. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    function handleChange(e) {
        setFormdata({ ...formdata, [e.target.name]: e.target.value });
    }

    return (
       <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 p-4">
            <form
                onSubmit={handleSubmit}
                className="bg-white flex flex-col gap-4 px-8 py-10 border border-slate-200 w-full max-w-sm rounded-2xl shadow-2xl shadow-black/30"
            >
                <div className="text-center mb-3">
                    <div className="w-full text-3xl text-center font-bold mb-4">
                       LOGIN
                    </div>

                    <h1 className="text-xl font-bold text-slate-900">
                        Welcome Back
                    </h1>
                </div>

                {errorMessage && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-3 rounded-xl text-sm">
                        {errorMessage}
                    </div>
                )}

                <label htmlFor="email" className="text-sm font-semibold text-slate-700">
                    Email Address
                </label>

                <input
                    id="email"
                    className="border border-slate-200 bg-slate-50 p-3 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                    placeholder="Enter your email"
                    required
                    type="email"
                    name="email"
                    value={formdata.email}
                    onChange={handleChange}
                />

                <label htmlFor="password" className="text-sm font-semibold text-slate-700">
                    Password
                </label>

                <input
                    id="password"
                    className="border border-slate-200 bg-slate-50 p-3 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                    placeholder="Enter your password"
                    required
                    type="password"
                    name="password"
                    value={formdata.password}
                    onChange={handleChange}
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-2"
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>

                <p className="text-center text-sm text-slate-500 mt-3">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="text-indigo-600 font-semibold hover:text-indigo-800 hover:underline"
                    >
                        Create Account
                    </Link>
                </p>
            </form>
        </div>
    );
}

export default Login;
