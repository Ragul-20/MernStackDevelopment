
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import API from "../components/api";
import { getStoredUser, performLogout } from "../utils/auth";

function Dashboard() {
    const location = useLocation();
    const navigate = useNavigate();

    const [userdata, setUserdata] = useState(
        () => location.state || getStoredUser()
    );
    const [loading, setLoading] = useState(!userdata);
    const [error, setError] = useState("");

    const navigationItems = [
        { name: "Dashboard", path: "/dashboard", icon: "⌂", end: true },
        { name: "Projects", path: "/projects", icon: "📁" },
        { name: "Tasks", path: "/tasks", icon: "✓" },
        { name: "Calendar", path: "/calendar", icon: "📅" },
        { name: "Clients", path: "/clients", icon: "👥" },
        { name: "Team", path: "/team", icon: "🤝" },
        { name: "Settings", path: "/settings", icon: "⚙" }
    ];

    const initials = userdata?.name
        ? userdata.name.charAt(0).toUpperCase()
        : "U";

    useEffect(() => {
        let active = true;

        const fetchUser = async () => {
            try {
                setError("");

                const response = await API.get("/users/getUserById");

                if (active && response.data.success === true) {
                    setUserdata(response.data.data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Failed to load user dashboard."
                    );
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
        <div className="min-h-screen bg-slate-50 text-slate-800 lg:flex">

            {/* LEFT SIDEBAR */}
            <aside className="z-20 flex w-full flex-col border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">

                {/* Logo */}
                <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white shadow-md">
                        W
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Workspace
                        </h2>
                        <p className="text-xs text-slate-500">
                            Productivity Center
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex-1 px-4 py-6">
                    <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
                        Main Menu
                    </p>

                    <nav className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
                        {navigationItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) =>
                                    `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                                        isActive
                                            ? "bg-indigo-50 text-indigo-700 shadow-sm"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                                    }`
                                }
                            >
                                <span className="text-lg">
                                    {item.icon}
                                </span>

                                {item.name}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* User Profile */}
                <div className="hidden border-t border-slate-100 p-4 lg:block">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                            {initials}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                                {userdata?.name || "User"}
                            </p>

                            <p className="text-xs capitalize text-slate-500">
                                {userdata?.role || "Member"}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => performLogout(navigate)}
                        className="w-full rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                        ↪ Logout
                    </button>
                </div>

                {/* Mobile Logout */}
                <div className="border-t border-slate-100 p-3 lg:hidden">
                    <button
                        onClick={() => performLogout(navigate)}
                        className="rounded-lg px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                        ↪ Logout
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="min-w-0 flex-1">
                <div className="mx-auto max-w-[1600px] p-4 md:p-7">

                    {/* Header */}
                    <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-600">
                                Workspace / Dashboard
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                Dashboard Overview
                            </h1>

                            <p className="mt-2 text-sm text-slate-500 sm:text-base">
                                Manage your workspace and keep track of your activities.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">

                            {userdata?.role === "admin" && (
                                <button
                                    onClick={() => navigate("/admin/dashboard")}
                                    className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                                >
                                    Admin Panel
                                </button>
                            )}

                            <button
                                onClick={() => navigate("/profile")}
                                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                            >
                                👤 My Profile
                            </button>
                        </div>
                    </header>

                    {/* Welcome Banner */}
                    <section className="mb-8 overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-emerald-50 p-7 shadow-sm sm:p-9">
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                            <div>
                                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                    User Dashboard
                                </span>

                                <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                    Welcome back,{" "}
                                    <span className="bg-gradient-to-r from-indigo-600 to-emerald-600 bg-clip-text text-transparent">
                                        {userdata?.name || "User"}
                                    </span>
                                    !
                                </h2>

                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                                    Manage your workspace, organize your tasks,
                                    collaborate with your team, and keep everything
                                    moving forward.
                                </p>
                            </div>

                            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-indigo-100 bg-white text-4xl font-bold text-indigo-600 shadow-lg shadow-indigo-100">
                                {initials}
                            </div>
                        </div>
                    </section>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Account Overview */}
                    <section className="mb-10">

                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Account Overview
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Your personal account information.
                                </p>
                            </div>

                            <button
                                onClick={() => navigate("/profile")}
                                className="rounded-lg px-3 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50 hover:text-indigo-800"
                            >
                                Edit Profile →
                            </button>
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                {[1, 2, 3, 4].map((item) => (
                                    <div
                                        key={item}
                                        className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
                                    />
                                ))}
                            </div>
                        ) : userdata ? (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                                <AccountCard
                                    title="Full Name"
                                    icon="👤"
                                    value={userdata.name || "Not available"}
                                />

                                <AccountCard
                                    title="Email Address"
                                    icon="✉️"
                                    value={userdata.email || "Not available"}
                                />

                                <AccountCard
                                    title="Age"
                                    icon="🎂"
                                    value={userdata.age ?? "Not available"}
                                />

                                <AccountCard
                                    title="Account Role"
                                    icon="🛡️"
                                    value={userdata.role || "user"}
                                    capitalize
                                />

                            </div>
                        ) : (
                            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
                                User information is currently unavailable.
                            </div>
                        )}
                    </section>

                    {/* Workspace Information */}
                    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Your Workspace
                                </h2>

                                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                                    Access your projects, tasks, calendar,
                                    clients, team members, and account settings
                                    using the navigation menu.
                                </p>
                            </div>

                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">
                                🚀
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                            <WorkspaceLink
                                title="Manage Projects"
                                description="Organize and track your projects."
                                icon="📁"
                                onClick={() => navigate("/projects")}
                            />

                            <WorkspaceLink
                                title="Manage Tasks"
                                description="Keep track of your daily activities."
                                icon="✓"
                                onClick={() => navigate("/tasks")}
                            />

                            <WorkspaceLink
                                title="View Calendar"
                                description="Manage events and deadlines."
                                icon="📅"
                                onClick={() => navigate("/calendar")}
                            />

                            <WorkspaceLink
                                title="Manage Clients"
                                description="Organize your client information."
                                icon="👥"
                                onClick={() => navigate("/clients")}
                            />

                            <WorkspaceLink
                                title="Manage Team"
                                description="View and manage team members."
                                icon="🤝"
                                onClick={() => navigate("/team")}
                            />

                            <WorkspaceLink
                                title="Account Settings"
                                description="Manage your profile and preferences."
                                icon="⚙"
                                onClick={() => navigate("/settings")}
                            />

                        </div>
                    </section>

                    {/* Footer */}
                    <footer className="mt-12 border-t border-slate-200 pt-6 text-center">
                        <p className="text-xs text-slate-400">
                            Workspace · Productivity Management
                        </p>
                    </footer>

                </div>
            </main>
        </div>
    );
}

function AccountCard({ title, icon, value, capitalize = false }) {
    return (
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md">
            <div className="mb-5 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                    {title}
                </span>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-xl">
                    {icon}
                </span>
            </div>

            <p className={`break-words text-lg font-bold text-slate-900 ${
                capitalize ? "capitalize text-emerald-600" : ""
            }`}>
                {value}
            </p>
        </div>
    );
}

function WorkspaceLink({ title, description, icon, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-indigo-300 hover:bg-indigo-50"
        >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
                {icon}
            </span>

            <span className="min-w-0">
                <span className="block font-semibold text-slate-900 transition group-hover:text-indigo-700">
                    {title}
                </span>

                <span className="mt-1 block text-sm leading-5 text-slate-500">
                    {description}
                </span>
            </span>
        </button>
    );
}

export default Dashboard;
