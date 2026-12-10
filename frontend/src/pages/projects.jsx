
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import API from "../components/api";
import { getStoredUser, performLogout } from "../utils/auth";

function Projects() {
    const navigate = useNavigate();

    const [userdata] = useState(() => getStoredUser());

    const [projects, setProjects] = useState([]);
    const [activeSection, setActiveSection] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        priority: "Medium",
        status: "Pending",
        dueDate: ""
    });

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

    // Fetch projects from backend
    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/projects");

            if (response.data.success) {
                setProjects(response.data.data || []);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch projects."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    // Create project
    const handleCreateProject = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");
        setSaving(true);

        try {
            const payload = {
                ...formData,
                dueDate: formData.dueDate || null
            };

            const response = await API.post("/projects", payload);

            if (response.data.success) {
                setMessage("Project created successfully!");

                setFormData({
                    title: "",
                    description: "",
                    priority: "Medium",
                    status: "Pending",
                    dueDate: ""
                });

                await fetchProjects();
                setActiveSection("active");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to create project."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const activeProjects = projects.filter(
        (project) =>
            project.status === "Pending" ||
            project.status === "In Progress"
    );

    const completedProjects = projects.filter(
        (project) => project.status === "Completed"
    );

    const getStatusStyle = (status) => {
        switch (status) {
            case "Completed":
                return "bg-emerald-50 text-emerald-700";
            case "In Progress":
                return "bg-blue-50 text-blue-700";
            default:
                return "bg-amber-50 text-amber-700";
        }
    };

    const projectSections = [
        {
            title: "Active Projects",
            description: "View and manage your ongoing projects.",
            icon: "🚀",
            color: "from-indigo-500 to-blue-600",
            action: "active"
        },
        {
            title: "Project Planning",
            description: "Organize ideas and plan upcoming work.",
            icon: "📋",
            color: "from-purple-500 to-violet-600",
            action: "planning"
        },
        {
            title: "Project Progress",
            description: "Keep track of your project activities.",
            icon: "📊",
            color: "from-emerald-500 to-teal-600",
            action: "progress"
        }
    ];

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
                                Workspace / Projects
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                Projects
                            </h1>

                            <p className="mt-2 text-sm text-slate-500 sm:text-base">
                                Manage your active projects and organize your work.
                            </p>
                        </div>

                        <Link
                            to="/dashboard"
                            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                            ← Back to Dashboard
                        </Link>
                    </header>

                    {/* Welcome Banner */}
                    <section className="mb-8 overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-blue-50 p-7 shadow-sm sm:p-9">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <span className="rounded-full border border-indigo-200 bg-indigo-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
                                    Project Management
                                </span>

                                <h2 className="mt-5 text-2xl font-bold text-slate-900 sm:text-3xl">
                                    Bring your ideas to life.
                                </h2>

                                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                                    Keep your projects organized, monitor progress,
                                    and stay focused on your goals.
                                </p>
                            </div>

                            <div className="text-6xl opacity-80">
                                🚀
                            </div>
                        </div>
                    </section>

                    {/* Quick Statistics */}
                    <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm text-slate-500">
                                Total Projects
                            </p>
                            <h3 className="mt-2 text-3xl font-bold text-slate-900">
                                {loading ? "..." : projects.length}
                            </h3>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm text-slate-500">
                                Active Projects
                            </p>
                            <h3 className="mt-2 text-3xl font-bold text-blue-600">
                                {loading ? "..." : activeProjects.length}
                            </h3>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm text-slate-500">
                                Completed Projects
                            </p>
                            <h3 className="mt-2 text-3xl font-bold text-emerald-600">
                                {loading ? "..." : completedProjects.length}
                            </h3>
                        </div>

                    </section>

                    {/* Error and Success Messages */}
                    {error && (
                        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                            {message}
                        </div>
                    )}

                    {/* Project Sections */}
                    <section>
                        <div className="mb-5">
                            <h2 className="text-xl font-bold text-slate-900">
                                Project Workspace
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Select a section to manage your projects.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                            {projectSections.map((item) => (
                                <button
                                    key={item.title}
                                    type="button"
                                    onClick={() => {
                                        setActiveSection(item.action);
                                        setError("");
                                        setMessage("");
                                    }}
                                    className={`group rounded-2xl border bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                                        activeSection === item.action
                                            ? "border-indigo-400 ring-2 ring-indigo-100"
                                            : "border-slate-200 hover:border-indigo-300"
                                    }`}
                                >
                                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-2xl shadow-md`}>
                                        {item.icon}
                                    </div>

                                    <h3 className="mt-6 text-lg font-bold text-slate-900 transition group-hover:text-indigo-600">
                                        {item.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        {item.description}
                                    </p>

                                    <p className="mt-4 text-sm font-semibold text-indigo-600">
                                        Open section →
                                    </p>
                                </button>
                            ))}

                        </div>
                    </section>

                    {/* Active Projects Section */}
                    {activeSection === "active" && (
                        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        Active Projects
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Your pending and ongoing projects.
                                    </p>
                                </div>

                                <button
                                    onClick={fetchProjects}
                                    disabled={loading}
                                    className="rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                                >
                                    Refresh
                                </button>
                            </div>

                            {loading ? (
                                <p className="py-8 text-center text-slate-500">
                                    Loading projects...
                                </p>
                            ) : activeProjects.length === 0 ? (
                                <p className="py-8 text-center text-slate-500">
                                    No active projects found. Create your first project using Project Planning.
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {activeProjects.map((project) => (
                                        <div
                                            key={project._id}
                                            className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <h3 className="font-bold text-slate-900">
                                                        {project.title}
                                                    </h3>

                                                    <p className="mt-2 text-sm text-slate-500">
                                                        {project.description || "No description provided."}
                                                    </p>
                                                </div>

                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(project.status)}`}>
                                                    {project.status}
                                                </span>
                                            </div>

                                            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                                                <span>
                                                    Priority: <strong>{project.priority}</strong>
                                                </span>

                                                {project.dueDate && (
                                                    <span>
                                                        Due: {new Date(project.dueDate).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {/* Project Planning Section */}
                    {activeSection === "planning" && (
                        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                            <h2 className="text-xl font-bold text-slate-900">
                                Create New Project
                            </h2>

                            <p className="mb-6 mt-1 text-sm text-slate-500">
                                Add a project to your workspace.
                            </p>

                            <form onSubmit={handleCreateProject} className="space-y-5">

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Project Title
                                    </label>

                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        placeholder="Enter project title"
                                        maxLength={100}
                                        required
                                        className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        placeholder="Describe your project..."
                                        maxLength={1000}
                                        rows={4}
                                        className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Priority
                                        </label>

                                        <select
                                            name="priority"
                                            value={formData.priority}
                                            onChange={handleInputChange}
                                            className="w-full rounded-lg border border-slate-200 bg-white p-3 outline-none focus:border-indigo-400"
                                        >
                                            <option value="Low">Low</option>
                                            <option value="Medium">Medium</option>
                                            <option value="High">High</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Status
                                        </label>

                                        <select
                                            name="status"
                                            value={formData.status}
                                            onChange={handleInputChange}
                                            className="w-full rounded-lg border border-slate-200 bg-white p-3 outline-none focus:border-indigo-400"
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                        </select>
                                    </div>

                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Due Date
                                    </label>

                                    <input
                                        type="date"
                                        name="dueDate"
                                        value={formData.dueDate}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-indigo-400"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full rounded-lg bg-indigo-600 p-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                                >
                                    {saving ? "Creating Project..." : "Create Project"}
                                </button>

                            </form>
                        </section>
                    )}

                    {/* Project Progress Section */}
                    {activeSection === "progress" && (
                        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                            <h2 className="text-xl font-bold text-slate-900">
                                Project Progress
                            </h2>

                            <p className="mb-6 mt-1 text-sm text-slate-500">
                                Overview of your project completion.
                            </p>

                            {loading ? (
                                <p className="py-6 text-center text-slate-500">
                                    Loading progress...
                                </p>
                            ) : (
                                <>
                                    <div className="mb-6">
                                        <div className="mb-2 flex justify-between text-sm">
                                            <span className="font-medium text-slate-700">
                                                Overall Completion
                                            </span>

                                            <span className="font-bold text-indigo-600">
                                                {projects.length
                                                    ? Math.round(
                                                        (completedProjects.length / projects.length) * 100
                                                    )
                                                    : 0}%
                                            </span>
                                        </div>

                                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                                                style={{
                                                    width: `${
                                                        projects.length
                                                            ? (completedProjects.length / projects.length) * 100
                                                            : 0
                                                    }%`
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        <div className="rounded-xl bg-amber-50 p-4">
                                            <p className="text-sm text-amber-700">
                                                Pending
                                            </p>
                                            <h3 className="mt-2 text-2xl font-bold text-amber-800">
                                                {projects.filter(p => p.status === "Pending").length}
                                            </h3>
                                        </div>

                                        <div className="rounded-xl bg-blue-50 p-4">
                                            <p className="text-sm text-blue-700">
                                                In Progress
                                            </p>
                                            <h3 className="mt-2 text-2xl font-bold text-blue-800">
                                                {projects.filter(p => p.status === "In Progress").length}
                                            </h3>
                                        </div>

                                        <div className="rounded-xl bg-emerald-50 p-4">
                                            <p className="text-sm text-emerald-700">
                                                Completed
                                            </p>
                                            <h3 className="mt-2 text-2xl font-bold text-emerald-800">
                                                {completedProjects.length}
                                            </h3>
                                        </div>
                                    </div>
                                </>
                            )}
                        </section>
                    )}

                    {/* Footer */}
                    <footer className="mt-12 border-t border-slate-200 pt-6 text-center">
                        <p className="text-xs text-slate-400">
                            Workspace · Projects Management
                        </p>
                    </footer>

                </div>
            </main>
        </div>
    );
}

export default Projects;
