import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../components/api";
import { getStoredUser, performLogout } from "../utils/auth";

function Dashboard() {
    const location = useLocation();
    const navigate = useNavigate();
    const [userdata, setUserdata] = useState(() => location.state || getStoredUser());
    const [loading, setLoading] = useState(!userdata);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        const fetchUser = async () => {
            try {
                  const response = await API.get("/users/getUserById");

                if (active && response.data.success === true) {
                    setUserdata(response.data.data);
                }
            } catch (err) {
                if (active) {
                    setError(err.response?.data?.message || "Failed to load user dashboard.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchUser();
        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 p-6">

            <div className="max-w-4xl mx-auto bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl shadow-2xl shadow-black/30">

                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 mb-6">

                    <div>
                        <span className="inline-block px-4 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold tracking-widest mb-3">
                            USER DASHBOARD
                        </span>

                        <h1 className="text-3xl font-bold text-slate-900">
                            Dashboard
                        </h1>

                        {userdata?.name && (
                            <p className="text-slate-500 mt-2">
                                Welcome back, <span className="font-semibold text-indigo-600">{userdata.name}</span>
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">

                        <button
                            onClick={() => navigate("/profile")}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-medium shadow-md shadow-indigo-200 transition cursor-pointer"
                        >
                            My Profile
                        </button>

                        {userdata?.role === "admin" && (
                            <button
                                onClick={() => navigate("/admin/dashboard")}
                                className="border border-indigo-600 text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-xl font-medium transition cursor-pointer"
                            >
                                Admin Panel
                            </button>
                        )}

                        <button
                            onClick={() => performLogout(navigate)}
                            className="border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-xl font-medium transition cursor-pointer"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-5">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="text-slate-500 py-5">Loading your workspace...</p>
                ) : userdata ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">

                        <div className="border border-slate-200 p-5 bg-slate-50 rounded-xl hover:border-indigo-300 transition">
                            <p className="text-sm text-slate-500 mb-2">Name</p>
                            <p className="font-semibold text-slate-900">{userdata.name}</p>
                        </div>

                        <div className="border border-slate-200 p-5 bg-slate-50 rounded-xl hover:border-indigo-300 transition">
                            <p className="text-sm text-slate-500 mb-2">Email</p>
                            <p className="font-semibold text-slate-900 break-all">{userdata.email}</p>
                        </div>

                        <div className="border border-slate-200 p-5 bg-slate-50 rounded-xl hover:border-indigo-300 transition">
                            <p className="text-sm text-slate-500 mb-2">Age</p>
                            <p className="font-semibold text-slate-900">{userdata.age}</p>
                        </div>

                        <div className="border border-slate-200 p-5 bg-slate-50 rounded-xl hover:border-indigo-300 transition">
                            <p className="text-sm text-slate-500 mb-2">Role</p>
                            <p className="font-semibold text-indigo-600 capitalize">{userdata.role || "user"}</p>
                        </div>

                    </div>
                ) : null}

                <div>
                    <div className="border-b border-slate-200 pb-3 mb-4">
                        <h2 className="text-xl font-bold text-slate-900">
                            Quick Navigation
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Quickly access your workspace sections
                        </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

                        <Link
                            to="/projects"
                            className="border border-slate-200 bg-slate-50 px-4 py-4 rounded-xl text-center font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition"
                        >
                            Projects
                        </Link>

                        <Link
                            to="/tasks"
                            className="border border-slate-200 bg-slate-50 px-4 py-4 rounded-xl text-center font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition"
                        >
                            Tasks
                        </Link>

                        <Link
                            to="/calendar"
                            className="border border-slate-200 bg-slate-50 px-4 py-4 rounded-xl text-center font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition"
                        >
                            Calendar
                        </Link>

                        <Link
                            to="/clients"
                            className="border border-slate-200 bg-slate-50 px-4 py-4 rounded-xl text-center font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition"
                        >
                            Clients
                        </Link>

                        <Link
                            to="/team"
                            className="border border-slate-200 bg-slate-50 px-4 py-4 rounded-xl text-center font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition"
                        >
                            Team
                        </Link>

                        <Link
                            to="/settings"
                            className="border border-slate-200 bg-slate-50 px-4 py-4 rounded-xl text-center font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition"
                        >
                            Settings
                        </Link>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Dashboard;
