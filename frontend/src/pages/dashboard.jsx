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
                const response = await API.get("/api/users/getUserById");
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
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-4xl mx-auto bg-white border p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-semibold">Dashboard</h1>
                        {userdata?.name && (
                            <p className="text-gray-600">Welcome back, {userdata.name}</p>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate("/profile")}
                            className="bg-black text-white px-4 py-2 rounded-3xl cursor-pointer"
                        >
                            My Profile
                        </button>
                        {userdata?.role === "admin" && (
                            <button
                                onClick={() => navigate("/admin/dashboard")}
                                className="border border-black px-4 py-2 rounded-3xl cursor-pointer"
                            >
                                Admin Panel
                            </button>
                        )}
                        <button
                            onClick={() => performLogout(navigate)}
                            className="border border-red-600 text-red-600 px-4 py-2 rounded-3xl cursor-pointer"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm mb-4">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="text-gray-600">Loading your workspace...</p>
                ) : userdata ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        <div className="border p-4 bg-gray-50">
                            <p className="text-sm text-gray-500">Name</p>
                            <p className="font-medium">{userdata.name}</p>
                        </div>
                        <div className="border p-4 bg-gray-50">
                            <p className="text-sm text-gray-500">Email</p>
                            <p className="font-medium">{userdata.email}</p>
                        </div>
                        <div className="border p-4 bg-gray-50">
                            <p className="text-sm text-gray-500">Age</p>
                            <p className="font-medium">{userdata.age}</p>
                        </div>
                        <div className="border p-4 bg-gray-50">
                            <p className="text-sm text-gray-500">Role</p>
                            <p className="font-medium capitalize">{userdata.role || "user"}</p>
                        </div>
                    </div>
                ) : null}

                <div>
                    <h2 className="text-lg font-medium mb-3">Quick Navigation</h2>
                    <div className="flex flex-wrap gap-3">
                        <Link to="/projects" className="border px-4 py-2 hover:bg-gray-100">Projects</Link>
                        <Link to="/tasks" className="border px-4 py-2 hover:bg-gray-100">Tasks</Link>
                        <Link to="/calendar" className="border px-4 py-2 hover:bg-gray-100">Calendar</Link>
                        <Link to="/clients" className="border px-4 py-2 hover:bg-gray-100">Clients</Link>
                        <Link to="/team" className="border px-4 py-2 hover:bg-gray-100">Team</Link>
                        <Link to="/settings" className="border px-4 py-2 hover:bg-gray-100">Settings</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
