
import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import API from "../components/api";
import { getStoredUser, performLogout } from "../utils/auth";

import {
    Users,
    Plus,
    Search,
    Mail,
    Phone,
    Building2,
    Pencil,
    Trash2,
    X,
    UserCheck,
    UserX,
    UserPlus,
    Loader2,
    RefreshCw,
    AlertCircle,
    Eye
} from "lucide-react";

const EMPTY_FORM = {
    name: "",
    email: "",
    phone: "",
    company: "",
    status: "Lead",
    notes: ""
};

const STATUS_STYLES = {
    Lead: "bg-amber-50 text-amber-700 border-amber-200",
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Inactive: "bg-slate-100 text-slate-600 border-slate-200"
};

function Clients() {
    const navigate = useNavigate();

    const [userdata] = useState(() => getStoredUser());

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

    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [viewingClient, setViewingClient] = useState(null);
    const [editingClient, setEditingClient] = useState(null);

    const [form, setForm] = useState(EMPTY_FORM);

    // FETCH CLIENTS
    const fetchClients = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/clients");

            if (response.data.success) {
                setClients(response.data.data || []);
            } else {
                setError("Unable to load clients.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load clients."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchClients();
    }, [fetchClients]);

    // FILTER CLIENTS
    const filteredClients = useMemo(() => {
        const query = search.trim().toLowerCase();

        return clients.filter(client => {
            const matchesSearch = !query || [
                client.name,
                client.email,
                client.phone,
                client.company
            ].some(value =>
                String(value || "").toLowerCase().includes(query)
            );

            const matchesStatus =
                statusFilter === "All" ||
                client.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [clients, search, statusFilter]);

    // STATISTICS
    const activeCount = clients.filter(
        client => client.status === "Active"
    ).length;

    const leadCount = clients.filter(
        client => client.status === "Lead"
    ).length;

    const inactiveCount = clients.filter(
        client => client.status === "Inactive"
    ).length;

    // FORM HANDLING
    const updateForm = (field, value) => {
        setForm(previous => ({
            ...previous,
            [field]: value
        }));
    };

    const openCreateModal = () => {
        setEditingClient(null);
        setViewingClient(null);
        setForm(EMPTY_FORM);
        setError("");
        setShowModal(true);
    };

    const openEditModal = client => {
        setEditingClient(client);
        setViewingClient(null);

        setForm({
            name: client.name || "",
            email: client.email || "",
            phone: client.phone || "",
            company: client.company || "",
            status: client.status || "Lead",
            notes: client.notes || ""
        });

        setError("");
        setShowModal(true);
    };

    const openViewModal = client => {
        setViewingClient(client);
        setEditingClient(null);
        setError("");
        setShowModal(true);
    };

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingClient(null);
        setViewingClient(null);
        setError("");
    };

    // CREATE / UPDATE CLIENT
    const handleSubmit = async e => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.name.trim()) {
            setError("Please enter the client name.");
            return;
        }

        if (!form.email.trim()) {
            setError("Please enter the client email.");
            return;
        }

        const payload = {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            company: form.company.trim(),
            status: form.status,
            notes: form.notes.trim()
        };

        try {
            setSaving(true);

            if (editingClient) {
                await API.put(
                    `/clients/${editingClient._id}`,
                    payload
                );

                setSuccess("Client updated successfully.");
            } else {
                await API.post("/clients", payload);

                setSuccess("Client created successfully.");
            }

            setShowModal(false);
            setEditingClient(null);

            await fetchClients();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save client."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE CLIENT
    const handleDelete = async client => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${client.name}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await API.delete(`/clients/${client._id}`);

            setShowModal(false);
            setViewingClient(null);
            setEditingClient(null);

            setSuccess("Client deleted successfully.");

            await fetchClients();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete client."
            );
        }
    };

    const formatDate = value => {
        if (!value) return "—";

        return new Intl.DateTimeFormat("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(new Date(value));
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 lg:flex">

            {/* LEFT SIDEBAR */}
            <aside className="z-20 flex w-full flex-col border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">

                {/* LOGO */}
                <div className="flex items-center gap-3 px-6 py-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xl font-bold text-white shadow-lg shadow-indigo-500/20">
                        W
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">
                            Workspace
                        </h1>

                        <p className="text-xs text-slate-500">
                            Productivity Center
                        </p>
                    </div>
                </div>

                <div className="mx-5 border-t border-slate-100" />

                {/* NAVIGATION */}
                <div className="px-4 py-5">
                    <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Main Menu
                    </p>

                    <nav className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                        {navigationItems.map(item => (
                            <NavLink
                                key={item.name}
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
                                <span className="flex h-6 w-6 items-center justify-center text-lg">
                                    {item.icon}
                                </span>

                                <span>{item.name}</span>

                                {item.name === "Dashboard" && (
                                    <span className="ml-auto hidden h-2 w-2 rounded-full bg-indigo-600 lg:block" />
                                )}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* SIDEBAR BOTTOM */}
                <div className="mt-auto hidden border-t border-slate-100 p-4 lg:block">

                    <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                            {initials}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                                {userdata?.name || "User"}
                            </p>

                            <p className="truncate text-xs capitalize text-slate-500">
                                {userdata?.role || "user"}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => performLogout(navigate)}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                        <span>↗</span>
                        Logout
                    </button>

                    <p className="mt-4 text-center text-xs text-slate-400">
                        Workspace © {new Date().getFullYear()}
                    </p>
                </div>

                {/* MOBILE LOGOUT */}
                <div className="flex justify-end px-4 pb-3 lg:hidden">
                    <button
                        onClick={() => performLogout(navigate)}
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600"
                    >
                        Logout ↗
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="min-w-0 flex-1">
                <div className="mx-auto max-w-[1600px] p-4 md:p-7">

                    {/* HEADER */}
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

                        <div>
                            <div className="flex items-center gap-2 text-indigo-600 text-sm mb-2 font-semibold">
                                <Users size={17} />
                                WORKSPACE / CLIENTS
                            </div>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                Clients
                            </h1>

                            <p className="text-slate-500 mt-2">
                                Manage your clients and build stronger relationships.
                            </p>
                        </div>

                        <button
                            onClick={openCreateModal}
                            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold transition shadow-sm"
                        >
                            <Plus size={19} />
                            Add Client
                        </button>
                    </div>

                    {/* ALERTS */}
                    {error && !showModal && (
                        <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2">
                            <AlertCircle size={18} />
                            <span>{error}</span>

                            <button
                                onClick={() => setError("")}
                                className="ml-auto"
                                aria-label="Close error"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-between gap-3">
                            <span>{success}</span>

                            <button
                                onClick={() => setSuccess("")}
                                aria-label="Close success"
                            >
                                <X size={17} />
                            </button>
                        </div>
                    )}

                    {/* STATISTICS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">

                        <StatCard
                            title="Total Clients"
                            value={clients.length}
                            icon={<Users />}
                            color="blue"
                        />

                        <StatCard
                            title="Active Clients"
                            value={activeCount}
                            icon={<UserCheck />}
                            color="emerald"
                        />

                        <StatCard
                            title="Potential Leads"
                            value={leadCount}
                            icon={<UserPlus />}
                            color="amber"
                        />

                        <StatCard
                            title="Inactive Clients"
                            value={inactiveCount}
                            icon={<UserX />}
                            color="red"
                        />
                    </div>

                    {/* CLIENTS TABLE */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                        {/* TOOLBAR */}
                        <div className="p-5 md:p-6 border-b border-slate-200">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        All Clients
                                    </h2>

                                    <p className="text-sm text-slate-500 mt-1">
                                        {filteredClients.length} client(s) found
                                    </p>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-3">

                                    <div className="relative">
                                        <Search
                                            size={18}
                                            className="absolute left-3 top-3 text-slate-400"
                                        />

                                        <input
                                            value={search}
                                            onChange={e => setSearch(e.target.value)}
                                            placeholder="Search clients..."
                                            className="w-full sm:w-64 bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <select
                                        value={statusFilter}
                                        onChange={e => setStatusFilter(e.target.value)}
                                        className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
                                    >
                                        <option value="All">All Statuses</option>
                                        <option value="Lead">Lead</option>
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>

                                    <button
                                        onClick={fetchClients}
                                        disabled={loading}
                                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
                                    >
                                        <RefreshCw
                                            size={16}
                                            className={loading ? "animate-spin" : ""}
                                        />
                                        Refresh
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* TABLE */}
                        {loading ? (
                            <div className="py-20 flex flex-col items-center text-slate-500">
                                <Loader2 size={30} className="animate-spin text-indigo-600 mb-3" />
                                Loading clients...
                            </div>
                        ) : filteredClients.length === 0 ? (
                            <div className="py-20 text-center">
                                <Users size={42} className="mx-auto text-slate-300 mb-4" />

                                <h3 className="font-semibold text-slate-800">
                                    No clients found
                                </h3>

                                <p className="text-sm text-slate-500 mt-2">
                                    Try changing your search or add a new client.
                                </p>

                                <button
                                    onClick={openCreateModal}
                                    className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                                >
                                    <Plus size={17} />
                                    Add Client
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">

                                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold">Client</th>
                                            <th className="px-6 py-4 font-semibold">Contact</th>
                                            <th className="px-6 py-4 font-semibold">Company</th>
                                            <th className="px-6 py-4 font-semibold">Status</th>
                                            <th className="px-6 py-4 font-semibold">Added</th>
                                            <th className="px-6 py-4 font-semibold text-right">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {filteredClients.map(client => (
                                            <tr
                                                key={client._id}
                                                className="hover:bg-slate-50 transition"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                                                            {client.name?.charAt(0)?.toUpperCase() || "C"}
                                                        </div>

                                                        <div>
                                                            <p className="font-semibold text-sm text-slate-900">
                                                                {client.name}
                                                            </p>

                                                            <p className="text-xs text-slate-500 mt-1">
                                                                {client.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="space-y-1 text-sm text-slate-600">
                                                        <p className="flex items-center gap-2">
                                                            <Mail size={14} />
                                                            {client.email}
                                                        </p>

                                                        {client.phone && (
                                                            <p className="flex items-center gap-2">
                                                                <Phone size={14} />
                                                                {client.phone}
                                                            </p>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-slate-600">
                                                    <span className="flex items-center gap-2">
                                                        <Building2 size={15} />
                                                        {client.company || "—"}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-3 py-1 rounded-full border text-xs font-semibold ${
                                                        STATUS_STYLES[client.status] ||
                                                        STATUS_STYLES.Lead
                                                    }`}>
                                                        {client.status}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-slate-500">
                                                    {formatDate(client.createdAt)}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-1">

                                                        <button
                                                            onClick={() => openViewModal(client)}
                                                            className="p-2 rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                                                            title="View client"
                                                        >
                                                            <Eye size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => openEditModal(client)}
                                                            className="p-2 rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                                                            title="Edit client"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => handleDelete(client)}
                                                            className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                                                            title="Delete client"
                                                        >
                                                            <Trash2 size={17} />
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

                    {/* FOOTER */}
                    <footer className="border-t border-slate-200 pt-6 mt-8 text-center">
                        <p className="text-xs text-slate-400">
                            © {new Date().getFullYear()} Workspace. All rights reserved.
                        </p>
                    </footer>

                    {/* CREATE / EDIT / VIEW MODAL */}
                    {showModal && (
                        <div
                            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
                            onClick={closeModal}
                        >
                            <div
                                className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl p-6 my-auto shadow-2xl"
                                onClick={e => e.stopPropagation()}
                            >

                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900">
                                            {viewingClient
                                                ? "Client Details"
                                                : editingClient
                                                    ? "Edit Client"
                                                    : "Add New Client"}
                                        </h2>

                                        <p className="text-sm text-slate-500 mt-1">
                                            {viewingClient
                                                ? "View the client's information."
                                                : "Enter the client information below."}
                                        </p>
                                    </div>

                                    <button
                                        onClick={closeModal}
                                        className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                                        aria-label="Close modal"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                {viewingClient ? (
                                    <div className="space-y-5">

                                        <div className="flex items-center gap-4 p-4 bg-indigo-50 rounded-xl">
                                            <div className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xl font-bold">
                                                {viewingClient.name?.charAt(0)?.toUpperCase()}
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900">
                                                    {viewingClient.name}
                                                </h3>

                                                <span className={`inline-flex mt-1 px-3 py-1 rounded-full border text-xs font-semibold ${
                                                    STATUS_STYLES[viewingClient.status] ||
                                                    STATUS_STYLES.Lead
                                                }`}>
                                                    {viewingClient.status}
                                                </span>
                                            </div>
                                        </div>

                                        <DetailRow
                                            icon={<Mail size={17} />}
                                            label="Email"
                                            value={viewingClient.email}
                                        />

                                        <DetailRow
                                            icon={<Phone size={17} />}
                                            label="Phone"
                                            value={viewingClient.phone}
                                        />

                                        <DetailRow
                                            icon={<Building2 size={17} />}
                                            label="Company"
                                            value={viewingClient.company}
                                        />

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
                                                Notes
                                            </p>

                                            <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-4 whitespace-pre-wrap">
                                                {viewingClient.notes || "No notes added."}
                                            </p>
                                        </div>

                                        <p className="text-xs text-slate-400">
                                            Added on {formatDate(viewingClient.createdAt)}
                                        </p>

                                        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                                            <button
                                                onClick={() => handleDelete(viewingClient)}
                                                className="px-4 py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 font-medium"
                                            >
                                                Delete
                                            </button>

                                            <button
                                                onClick={() => openEditModal(viewingClient)}
                                                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                                            >
                                                Edit Client
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="space-y-4">

                                        {error && (
                                            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                                                <AlertCircle size={17} />
                                                {error}
                                            </div>
                                        )}

                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                Client Name *
                                            </label>

                                            <input
                                                required
                                                maxLength={100}
                                                value={form.name}
                                                onChange={e => updateForm("name", e.target.value)}
                                                placeholder="Enter full name"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                Email Address *
                                            </label>

                                            <input
                                                required
                                                type="email"
                                                maxLength={150}
                                                value={form.email}
                                                onChange={e => updateForm("email", e.target.value)}
                                                placeholder="client@example.com"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                                    Phone Number
                                                </label>

                                                <input
                                                    type="tel"
                                                    maxLength={25}
                                                    value={form.phone}
                                                    onChange={e => updateForm("phone", e.target.value)}
                                                    placeholder="+91 9876543210"
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-400"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                                    Company
                                                </label>

                                                <input
                                                    maxLength={120}
                                                    value={form.company}
                                                    onChange={e => updateForm("company", e.target.value)}
                                                    placeholder="Company name"
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-400"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                Client Status
                                            </label>

                                            <select
                                                value={form.status}
                                                onChange={e => updateForm("status", e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-400"
                                            >
                                                <option value="Lead">Lead</option>
                                                <option value="Active">Active</option>
                                                <option value="Inactive">Inactive</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                Notes
                                            </label>

                                            <textarea
                                                rows={4}
                                                maxLength={2000}
                                                value={form.notes}
                                                onChange={e => updateForm("notes", e.target.value)}
                                                placeholder="Additional client information..."
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-400 resize-none"
                                            />
                                        </div>

                                        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-slate-200">

                                            <button
                                                type="button"
                                                onClick={closeModal}
                                                disabled={saving}
                                                className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="submit"
                                                disabled={saving}
                                                className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-60 flex items-center justify-center gap-2"
                                            >
                                                {saving && (
                                                    <Loader2 size={17} className="animate-spin" />
                                                )}

                                                {editingClient ? "Save Changes" : "Create Client"}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

// STATISTICS CARD
function StatCard({ title, value, icon, color }) {
    const colors = {
        blue: "bg-indigo-50 text-indigo-600",
        emerald: "bg-emerald-50 text-emerald-600",
        amber: "bg-amber-50 text-amber-600",
        red: "bg-red-50 text-red-600"
    };

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-slate-500">{title}</p>

                    <h3 className="text-3xl font-bold mt-3 text-slate-900">
                        {value}
                    </h3>
                </div>

                <div className={`p-3 rounded-xl ${colors[color]}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

// CLIENT DETAIL ROW
function DetailRow({ icon, label, value }) {
    return (
        <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-100 text-slate-500">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-slate-400">{label}</p>

                <p className="text-sm font-medium text-slate-800 break-words">
                    {value || "Not provided"}
                </p>
            </div>
        </div>
    );
}

export default Clients;
