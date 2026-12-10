
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    User,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    CalendarDays,
} from "lucide-react";

import { registerschema } from "../components/FormSchema/registerSchema";
import API from "../components/api";

function Register() {
    const navigate = useNavigate();

    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(registerschema)
    });

    const onSubmit = async (data) => {
        setServerError("");
        setLoading(true);

        try {
            const response = await API.post("/auth/register", data);

            if (response.data.success === true) {
                navigate("/", { replace: true });
            } else {
                setServerError(response.data.message || "Registration failed.");
            }
        } catch (error) {
            setServerError(
                error.response?.data?.message ||
                error.message ||
                "Registration failed."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-indigo-50 flex items-center justify-center px-4 py-10 sm:px-6">

            <div className="w-full max-w-xl">

                {/* Registration Card */}
                <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl shadow-slate-200/70 px-7 py-12 sm:px-12 sm:py-14 lg:px-14">

                    {/* Heading */}
                    <div className="mb-10">

                        <div className="text-sm font-bold tracking-widest text-indigo-600 uppercase mb-4">
                            Create Account
                        </div>

                        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">
                            Get started
                        </h1>

                        <p className="text-base text-slate-500 mt-4 leading-7">
                            Create your account to access your workspace.
                        </p>
                    </div>

                    {/* Server Error */}
                    {serverError && (
                        <div
                            role="alert"
                            className="mb-7 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600"
                        >
                            <ShieldCheck size={20} className="shrink-0 mt-0.5" />
                            <p>{serverError}</p>
                        </div>
                    )}

                    {/* Registration Form */}
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">

                        {/* Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-base font-semibold text-slate-700 mb-3"
                            >
                                Full Name
                            </label>

                            <div className="relative">
                                <User
                                    size={21}
                                    className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="name"
                                    type="text"
                                    placeholder="Enter your full name"
                                    autoComplete="name"
                                    {...register("name")}
                                    className={`w-full border bg-slate-50 rounded-2xl py-5 pl-14 pr-5 text-base text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${
                                        errors.name
                                            ? "border-red-300"
                                            : "border-slate-200"
                                    }`}
                                />
                            </div>

                            {errors.name?.message && (
                                <p className="text-red-500 text-sm mt-2">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="reg-email"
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
                                    id="reg-email"
                                    type="email"
                                    placeholder="name@example.com"
                                    autoComplete="email"
                                    {...register("email")}
                                    className={`w-full border bg-slate-50 rounded-2xl py-5 pl-14 pr-5 text-base text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${
                                        errors.email
                                            ? "border-red-300"
                                            : "border-slate-200"
                                    }`}
                                />
                            </div>

                            {errors.email?.message && (
                                <p className="text-red-500 text-sm mt-2">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="reg-password"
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
                                    id="reg-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    {...register("password")}
                                    className={`w-full border bg-slate-50 rounded-2xl py-5 pl-14 pr-14 text-base text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${
                                        errors.password
                                            ? "border-red-300"
                                            : "border-slate-200"
                                    }`}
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

                            {errors.password?.message && (
                                <p className="text-red-500 text-sm mt-2">
                                    {errors.password.message}
                                </p>
                            )}
                        </div>

                        {/* Age */}
                        <div>
                            <label
                                htmlFor="age"
                                className="block text-base font-semibold text-slate-700 mb-3"
                            >
                                Age
                            </label>

                            <div className="relative">
                                <CalendarDays
                                    size={21}
                                    className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="age"
                                    type="number"
                                    placeholder="Enter your age"
                                    {...register("age")}
                                    className={`w-full border bg-slate-50 rounded-2xl py-5 pl-14 pr-5 text-base text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${
                                        errors.age
                                            ? "border-red-300"
                                            : "border-slate-200"
                                    }`}
                                />
                            </div>

                            {errors.age?.message && (
                                <p className="text-red-500 text-sm mt-2">
                                    {errors.age.message}
                                </p>
                            )}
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
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    Create Account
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
                                OR
                            </span>
                        </div>
                    </div>

                    {/* Login Link */}
                    <p className="text-center text-base text-slate-500">
                        Already have an account?{" "}
                        <Link
                            to="/"
                            className="text-indigo-600 font-bold hover:text-indigo-800 hover:underline transition"
                        >
                            Sign In
                        </Link>
                    </p>

                    {/* Security Footer */}
                    <div className="mt-9 pt-7 border-t border-slate-100 flex items-center justify-center gap-2 text-sm text-slate-400">
                        <ShieldCheck size={18} />
                        Secure account registration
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

export default Register;
