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
            const response = await API.post("/api/auth/login", formdata);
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
        <div className="min-h-screen flex justify-center items-center bg-gray-300 p-4">
            <form onSubmit={handleSubmit} className="bg-white flex flex-col gap-4 px-8 py-10 border w-full max-w-sm">
                <h1 className="text-center text-2xl font-semibold">Login</h1>

                {errorMessage && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
                        {errorMessage}
                    </div>
                )}

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    className="border border-black p-2 rounded-2xl"
                    placeholder="Enter your email"
                    required
                    type="email"
                    name="email"
                    value={formdata.email}
                    onChange={handleChange}
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    className="border border-black p-2 rounded-2xl mb-4"
                    placeholder="Enter Password"
                    required
                    type="password"
                    name="password"
                    value={formdata.password}
                    onChange={handleChange}
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-black text-white p-2 rounded-3xl disabled:opacity-60 cursor-pointer"
                >
                    {loading ? "Signing in..." : "Submit"}
                </button>

                <p className="text-center text-sm text-gray-600 mt-2">
                    Don&apos;t have an account?{" "}
                    <Link to="/register" className="text-black font-medium underline">
                        Register
                    </Link>
                </p>
            </form>
        </div>
    );
}

export default Login;
