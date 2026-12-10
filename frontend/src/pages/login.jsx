
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import {
    LockKeyhole,
    Mail,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
} from "lucide-react";

import API from "../components/api";
import { getDecodedToken, setAuthSession } from "../utils/auth";

function Login() {
    const navigate = useNavigate();

    const [formdata, setFormdata] = useState({
        email: "",
        password: "",
    });

    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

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
                    navigate("/dashboard", {
                        state: response.data.user,
                        replace: true,
                    });
                } else if (decoded.role === "admin") {
                    navigate("/admin/dashboard", {
                        state: response.data.user,
                        replace: true,
                    });
                } else {
                    setErrorMessage("Invalid user role.");
                }
            } else {
                setErrorMessage(response.data.message || "Login failed.");
            }
        } catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                "Unable to sign in. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    function handleChange(e) {
        setFormdata({
            ...formdata,
            [e.target.name]: e.target.value,
        });
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-indigo-50 flex items-center justify-center px-4 py-10 sm:px-6">

            <div className="w-full max-w-xl">

                {/* Login Card */}
                <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl shadow-slate-200/70 px-7 py-12 sm:px-12 sm:py-14 lg:px-14">

                    {/* Header */}
                    <div className="mb-10">

                        <div className="text-sm font-bold tracking-widest text-indigo-600 uppercase mb-4">
                            Account Login
                        </div>

                        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">
                            Welcome back
                        </h1>

                        <p className="text-base text-slate-500 mt-4 leading-7">
                            Sign in to access your account and continue managing your workspace.
                        </p>
                    </div>

                    {/* Error Message */}
                    {errorMessage && (
                        <div
                            role="alert"
                            className="mb-7 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600"
                        >
                            <ShieldCheck size={20} className="shrink-0 mt-0.5" />
                            <p>{errorMessage}</p>
                        </div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-7">

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-base font-semibold text-slate-700 mb-3"
                            >
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={21}
                                    className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="name@example.com"
                                    autoComplete="email"
                                    required
                                    value={formdata.email}
                                    onChange={handleChange}
                                    className="w-full border border-slate-200 bg-slate-50 rounded-2xl py-5 pl-14 pr-5 text-base text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-base font-semibold text-slate-700 mb-3"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={21}
                                    className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    value={formdata.password}
                                    onChange={handleChange}
                                    className="w-full border border-slate-200 bg-slate-50 rounded-2xl py-5 pl-14 pr-14 text-base text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <EyeOff size={21} />
                                    ) : (
                                        <Eye size={21} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white py-5 px-6 rounded-2xl font-bold text-base shadow-xl shadow-indigo-200 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed mt-4"
                        >
                            {loading ? (
                                <>
                                    <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={21} />
                                </>
                            )}
                        </button>

                    </form>

                    {/* Divider */}
                    <div className="relative my-9">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200" />
                        </div>

                        <div className="relative flex justify-center">
                            <span className="bg-white px-5 text-xs font-medium tracking-wide text-slate-400">
                                NEW TO WORKSPACE?
                            </span>
                        </div>
                    </div>

                    {/* Register Link */}
                    <p className="text-center text-base text-slate-500">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="text-indigo-600 font-bold hover:text-indigo-800 hover:underline transition"
                        >
                            Create Account
                        </Link>
                    </p>

                    {/* Security Footer */}
                    <div className="mt-9 pt-7 border-t border-slate-100 flex items-center justify-center gap-2 text-sm text-slate-400">
                        <ShieldCheck size={18} />
                        Secure account authentication
                    </div>

                </div>

                {/* Copyright */}
                <p className="text-center text-sm text-slate-400 mt-7">
                    © {new Date().getFullYear()} Workspace
                </p>

            </div>
        </div>
    );
}

export default Login;
