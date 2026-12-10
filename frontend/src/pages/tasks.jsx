
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import API from "../components/api";
import { getStoredUser, performLogout } from "../utils/auth";

function Tasks() {
    const navigate = useNavigate();

    const [userdata] = useState(() => getStoredUser());

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const initialForm = {
        title: "",
        description: "",
        priority: "Medium",
        status: "Pending",
        dueDate: ""
    };

    const [formData, setFormData] = useState(initialForm);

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

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("token")}`
    });

    // Fetch all tasks
    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/users/tasks", {
                headers: getHeaders()
            });

            setTasks(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to fetch tasks."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Open create form
    const openCreateForm = () => {
        setEditingTask(null);
        setFormData(initialForm);
        setShowForm(true);
        setError("");
    };

    // Open edit form
    const openEditForm = (task) => {
        setEditingTask(task);

        setFormData({
            title: task.title || "",
            description: task.description || "",
            priority: task.priority || "Medium",
            status: task.status || "Pending",
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().split("T")[0]
                : ""
        });

        setShowForm(true);
        setError("");
    };

    // Create or update task
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            setError("Task title is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const payload = {
                ...formData,
                title: formData.title.trim(),
                description: formData.description.trim(),
                dueDate: formData.dueDate || null
            };

            if (editingTask) {
                await API.put(
                    `/users/tasks/${editingTask._id}`,
                    payload,
                    { headers: getHeaders() }
                );
            } else {
                await API.post(
                    "/users/tasks",
                    payload,
                    { headers: getHeaders() }
                );
            }

            setShowForm(false);
            setEditingTask(null);
            setFormData(initialForm);

            await fetchTasks();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to save task."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete task
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await API.delete(`/users/tasks/${id}`, {
                headers: getHeaders()
            });

            setTasks((prev) => prev.filter((task) => task._id !== id));
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to delete task."
            );
        }
    };

    // Update task status directly
    const handleStatusChange = async (task, status) => {
        try {
            setError("");

            const response = await API.put(
                `/users/tasks/${task._id}`,
                { status },
                { headers: getHeaders() }
            );

            const updatedTask = response.data.data;

            setTasks((prev) =>
                prev.map((item) =>
                    item._id === task._id ? updatedTask : item
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to update status."
            );
        }
    };

    const getPriorityStyle = (priority) => {
        switch (priority) {
            case "High":
                return "bg-red-100 text-red-700";
            case "Medium":
                return "bg-amber-100 text-amber-700";
            case "Low":
                return "bg-green-100 text-green-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "Completed":
                return "bg-green-100 text-green-700";
            case "In Progress":
                return "bg-blue-100 text-blue-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    const pendingTasks = tasks.filter(
        (task) => task.status === "Pending"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => task.status === "In Progress"
    ).length;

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

                {/* User Profile - Desktop */}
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
                    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-600">
                                Workspace / Tasks
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900">
                                My Tasks
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Organize your work, track progress and manage your tasks.
                            </p>
                        </div>

                        <button
                            onClick={openCreateForm}
                            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-700"
                        >
                            + Create New Task
                        </button>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            <span>{error}</span>
                            <button
                                onClick={() => setError("")}
                                className="ml-3 font-bold"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    {/* Statistics */}
                    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm font-medium text-slate-500">
                                Total Tasks
                            </p>
                            <h2 className="mt-3 text-3xl font-bold text-slate-800">
                                {loading ? "..." : tasks.length}
                            </h2>
                            <p className="mt-2 text-xs text-slate-400">
                                All your tasks
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm font-medium text-slate-500">
                                Pending
                            </p>
                            <h2 className="mt-3 text-3xl font-bold text-amber-600">
                                {loading ? "..." : pendingTasks}
                            </h2>
                            <p className="mt-2 text-xs text-slate-400">
                                Waiting to start
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm font-medium text-slate-500">
                                In Progress
                            </p>
                            <h2 className="mt-3 text-3xl font-bold text-blue-600">
                                {loading ? "..." : inProgressTasks}
                            </h2>
                            <p className="mt-2 text-xs text-slate-400">
                                Currently working
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm font-medium text-slate-500">
                                Completed
                            </p>
                            <h2 className="mt-3 text-3xl font-bold text-green-600">
                                {loading ? "..." : completedTasks}
                            </h2>
                            <p className="mt-2 text-xs text-slate-400">
                                Successfully completed
                            </p>
                        </div>

                    </div>

                    {/* Task List */}
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

                        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    All Tasks
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Manage and monitor your activities.
                                </p>
                            </div>

                            <button
                                onClick={fetchTasks}
                                disabled={loading}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                ↻ Refresh
                            </button>
                        </div>

                        {loading ? (
                            <div className="p-12 text-center text-slate-500">
                                Loading tasks...
                            </div>
                        ) : tasks.length === 0 ? (
                            <div className="p-12 text-center">
                                <div className="mb-3 text-5xl">📋</div>
                                <h3 className="text-lg font-semibold text-slate-700">
                                    No tasks yet
                                </h3>
                                <p className="mt-2 text-sm text-slate-500">
                                    Create your first task to get started.
                                </p>
                                <button
                                    onClick={openCreateForm}
                                    className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    Create Task
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">
                                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-6 py-4">Task</th>
                                            <th className="px-6 py-4">Priority</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Due Date</th>
                                            <th className="px-6 py-4 text-center">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {tasks.map((task) => (
                                            <tr
                                                key={task._id}
                                                className="transition hover:bg-slate-50"
                                            >
                                                <td className="px-6 py-5">
                                                    <p className="font-semibold text-slate-800">
                                                        {task.title}
                                                    </p>
                                                    <p className="mt-1 max-w-xs truncate text-sm text-slate-500">
                                                        {task.description || "No description"}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getPriorityStyle(task.priority)}`}>
                                                        {task.priority}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <select
                                                        value={task.status}
                                                        onChange={(e) =>
                                                            handleStatusChange(
                                                                task,
                                                                e.target.value
                                                            )
                                                        }
                                                        className={`rounded-full border-0 px-3 py-2 text-xs font-semibold outline-none ${getStatusStyle(task.status)}`}
                                                    >
                                                        <option value="Pending">Pending</option>
                                                        <option value="In Progress">In Progress</option>
                                                        <option value="Completed">Completed</option>
                                                    </select>
                                                </td>

                                                <td className="px-6 py-5 text-sm text-slate-600">
                                                    {task.dueDate
                                                        ? new Date(task.dueDate).toLocaleDateString()
                                                        : "No due date"}
                                                </td>

                                                <td className="px-6 py-5">
                                                    <div className="flex items-center justify-center gap-3">
                                                        <button
                                                            onClick={() => openEditForm(task)}
                                                            className="rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            onClick={() => handleDelete(task._id)}
                                                            className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <footer className="mt-12 border-t border-slate-200 pt-6 text-center">
                        <p className="text-xs text-slate-400">
                            Workspace · Task Management
                        </p>
                    </footer>

                </div>
            </main>

            {/* Create / Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

                    <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b border-slate-100 p-6">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    {editingTask ? "Edit Task" : "Create New Task"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter the details of your task.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowForm(false)}
                                className="rounded-lg px-3 py-1 text-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Task Title *
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Enter task title"
                                    maxLength={100}
                                    required
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe your task..."
                                    rows="3"
                                    maxLength={1000}
                                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Priority
                                    </label>
                                    <select
                                        name="priority"
                                        value={formData.priority}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Status
                                    </label>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Due Date
                                </label>
                                <input
                                    type="date"
                                    name="dueDate"
                                    value={formData.dueDate}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500"
                                />
                            </div>

                            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingTask
                                            ? "Update Task"
                                            : "Create Task"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Tasks;
