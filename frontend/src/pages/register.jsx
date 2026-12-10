import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerschema } from "../components/FormSchema/registerSchema";
import API from "../components/api";

function Register() {
    const navigate = useNavigate();
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);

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
                error.response?.data?.message || error.message || "Registration failed."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 p-4">

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="bg-white flex flex-col gap-2 px-8 py-8 border border-slate-200 w-full max-w-sm rounded-2xl shadow-2xl shadow-black/30"
            >
                <div className="text-center mb-3">
                    <div className="w-full text-3xl text-center font-bold mb-4">
                            REGISTER
                    </div>

                    <h2 className="text-xl font-bold text-slate-900">
                        Create Account
                    </h2>
                </div>

                {serverError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-3 rounded-xl text-sm">
                        {serverError}
                    </div>
                )}

                <label htmlFor="name" className="text-sm font-semibold text-slate-700">
                    Name
                </label>

                <input
                    id="name"
                    className="border border-slate-200 bg-slate-50 p-3 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                    placeholder="Enter your name"
                    type="text"
                    {...register("name")}
                />
                <p className="text-red-500 text-xs mb-1">{errors.name?.message}</p>

                <label htmlFor="reg-email" className="text-sm font-semibold text-slate-700">
                    Email Address
                </label>

                <input
                    id="reg-email"
                    className="border border-slate-200 bg-slate-50 p-3 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                    placeholder="Enter your email"
                    type="email"
                    {...register("email")}
                />
                <p className="text-red-500 text-xs mb-1">{errors.email?.message}</p>

                <label htmlFor="reg-password" className="text-sm font-semibold text-slate-700">
                    Password
                </label>

                <input
                    id="reg-password"
                    className="border border-slate-200 bg-slate-50 p-3 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                    placeholder="Enter your password"
                    type="password"
                    {...register("password")}
                />
                <p className="text-red-500 text-xs mb-1">{errors.password?.message}</p>

                <label htmlFor="age" className="text-sm font-semibold text-slate-700">
                    Age
                </label>

                <input
                    id="age"
                    className="border border-slate-200 bg-slate-50 p-3 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                    placeholder="Enter your age"
                    type="number"
                    {...register("age")}
                />
                <p className="text-red-500 text-xs mb-1">{errors.age?.message}</p>

                <button
                    className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-2"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Registering..." : "Create Account"}
                </button>

                <p className="text-center text-sm text-slate-500 mt-3">
                    Already have an account?{" "}
                    <Link
                        to="/"
                        className="text-indigo-600 font-semibold hover:text-indigo-800 hover:underline"
                    >
                        Login
                    </Link>
                </p>
            </form>
        </div>
    );
}

export default Register;