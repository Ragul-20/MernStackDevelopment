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
            const response = await API.post("/api/auth/register", data);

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
        <div className="min-h-screen flex justify-center items-center bg-gray-300 p-4">
            <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 w-full max-w-sm border border-black">
                <h2 className="text-3xl font-semibold mb-5 text-center">Register</h2>

                {serverError && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm mb-3">
                        {serverError}
                    </div>
                )}

                <label htmlFor="name">Name</label>
                <input
                    id="name"
                    className="border border-black rounded-3xl p-2 w-full mb-1"
                    placeholder="Enter your name"
                    type="text"
                    {...register("name")}
                />
                <p className="text-red-600 text-sm mb-2">{errors.name?.message}</p>

                <label htmlFor="reg-email">Email</label>
                <input
                    id="reg-email"
                    className="border border-black rounded-3xl p-2 w-full mb-1"
                    placeholder="Enter your email"
                    type="email"
                    {...register("email")}
                />
                <p className="text-red-600 text-sm mb-2">{errors.email?.message}</p>

                <label htmlFor="reg-password">Password</label>
                <input
                    id="reg-password"
                    className="border border-black rounded-3xl p-2 w-full mb-1"
                    placeholder="Enter Password"
                    type="password"
                    {...register("password")}
                />
                <p className="text-red-600 text-sm mb-2">{errors.password?.message}</p>

                <label htmlFor="age">Age</label>
                <input
                    id="age"
                    className="border border-black rounded-3xl p-2 w-full mb-1"
                    placeholder="Enter your age"
                    type="number"
                    {...register("age")}
                />
                <p className="text-red-600 text-sm mb-2">{errors.age?.message}</p>

                <button
                    className="bg-black text-white rounded-3xl p-2 w-full mt-3 disabled:opacity-60 cursor-pointer"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Registering..." : "Submit"}
                </button>

                <p className="text-center text-sm text-gray-600 mt-4">
                    Already have an account?{" "}
                    <Link to="/" className="text-black font-medium underline">
                        Login
                    </Link>
                </p>
            </form>
        </div>
    );
}

export default Register;
