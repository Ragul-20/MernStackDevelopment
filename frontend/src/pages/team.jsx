
import { useEffect, useMemo, useState } from "react";
import {
    Users,
    UserPlus,
    Search,
    BriefcaseBusiness,
    MapPin,
    Mail,
    Phone,
    Pencil,
    Trash2,
    Eye,
    X,
    Loader2,
    RefreshCw,
    UserCheck,
    UserX,
    Clock3
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import API from "../components/api";
import { getStoredUser, performLogout } from "../utils/auth";

const emptyForm = {
    name: "",
    email: "",
    position: "",
    department: "",
    phone: "",
    location: "",
    status: "Active"
};

const statusStyles = {
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Inactive: "bg-slate-100 text-slate-600 border-slate-200",
    "On Leave": "bg-amber-50 text-amber-700 border-amber-200"
};

function Team() {
    const navigate = useNavigate();

    const [userdata] = useState(() => getStoredUser());

    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const [modal, setModal] = useState("");
    const [selectedMember, setSelectedMember] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const navigationItems = [
        { name: "Dashboard", path: "/dashboard", icon: "⌂", end: true },
        { name: "Projects", path: "/projects", icon: "📁" },
        { name: "Tasks", path: "/tasks", icon: "✓" },
        { name: "Calendar", path: "/calendar", icon: "📅" },
        { name: "Clients", path: "/clients", icon: "👥" },
        { name: "Team", path: "/team", icon: "🤝" },
        { name: "Settings", path: "/settings", icon: "⚙" }
    ];

    const userInitial = userdata?.name
        ? userdata.name.charAt(0).toUpperCase()
        : "U";

    const fetchMembers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/team");
            setMembers(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load team members."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, []);

    const stats = useMemo(() => ({
        total: members.length,
        active: members.filter(m => m.status === "Active").length,
        inactive: members.filter(m => m.status === "Inactive").length,
        leave: members.filter(m => m.status === "On Leave").length
    }), [members]);

    const filteredMembers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return members.filter(member => {
            const matchesSearch =
                member.name?.toLowerCase().includes(query) ||
                member.email?.toLowerCase().includes(query) ||
                member.position?.toLowerCase().includes(query) ||
                member.department?.toLowerCase().includes(query);

            const matchesStatus =
                filter === "All" || member.status === filter;

            return matchesSearch && matchesStatus;
        });
    }, [members, search, filter]);

    const openAddModal = () => {
        setForm(emptyForm);
        setSelectedMember(null);
        setError("");
        setModal("add");
    };

    const openEditModal = member => {
        setSelectedMember(member);
        setForm({
            name: member.name || "",
            email: member.email || "",
            position: member.position || "",
            department: member.department || "",
            phone: member.phone || "",
            location: member.location || "",
            status: member.status || "Active"
        });
        setError("");
        setModal("edit");
    };

    const openViewModal = member => {
        setSelectedMember(member);
        setError("");
        setModal("view");
    };

    const closeModal = () => {
        if (saving) return;
        setModal("");
        setSelectedMember(null);
        setError("");
    };

    const handleChange = event => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async event => {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (modal === "add") {
                await API.post("/team", form);
                setSuccess("Team member added successfully.");
            } else {
                await API.put(`/team/${selectedMember._id}`, form);
                setSuccess("Team member updated successfully.");
            }

            setModal("");
            setSelectedMember(null);
            await fetchMembers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save team member."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async member => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${member.name}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await API.delete(`/team/${member._id}`);

            setMembers(previous =>
                previous.filter(item => item._id !== member._id)
            );

            setSuccess("Team member deleted successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete team member."
            );
        }
    };

    const formatDate = date => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const initials = name =>
        name?.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part[0])
            .join("")
            .toUpperCase() || "TM";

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
                        {navigationItems.map(item => (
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
                            {userInitial}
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
                                Workspace / Team
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                Team Members
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Manage your team, departments and member details.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={fetchMembers}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100 disabled:opacity-50"
                            >
                                <RefreshCw size={16} />
                                Refresh
                            </button>

                            <button
                                onClick={openAddModal}
                                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                            >
                                <UserPlus size={17} />
                                Add Member
                            </button>
                        </div>
                    </div>

                    {/* Notifications */}
                    {error && !modal && (
                        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                            <button
                                onClick={() => setError("")}
                                className="float-right"
                            >
                                <X size={17} />
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                            {success}
                            <button
                                onClick={() => setSuccess("")}
                                className="float-right"
                            >
                                <X size={17} />
                            </button>
                        </div>
                    )}

                    {/* Statistics */}
                    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Total Members"
                            value={stats.total}
                            icon={<Users size={21} />}
                            color="indigo"
                        />
                        <StatCard
                            title="Active Members"
                            value={stats.active}
                            icon={<UserCheck size={21} />}
                            color="emerald"
                        />
                        <StatCard
                            title="Inactive Members"
                            value={stats.inactive}
                            icon={<UserX size={21} />}
                            color="slate"
                        />
                        <StatCard
                            title="On Leave"
                            value={stats.leave}
                            icon={<Clock3 size={21} />}
                            color="amber"
                        />
                    </div>

                    {/* Search and Filters */}
                    <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex flex-col gap-4 lg:flex-row">
                            <div className="relative flex-1">
                                <Search
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Search by name, email, position or department..."
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <select
                                value={filter}
                                onChange={e => setFilter(e.target.value)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400"
                            >
                                <option value="All">All Members</option>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                                <option value="On Leave">On Leave</option>
                            </select>
                        </div>
                    </div>

                    {/* Team Table */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="font-bold text-slate-900">
                                    Team Directory
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    {filteredMembers.length} member(s) found
                                </p>
                            </div>
                            <Users className="text-indigo-500" size={22} />
                        </div>

                        {loading ? (
                            <div className="flex min-h-64 items-center justify-center gap-3 text-slate-500">
                                <Loader2 className="animate-spin" size={22} />
                                Loading team members...
                            </div>
                        ) : filteredMembers.length === 0 ? (
                            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                                <div className="mb-4 rounded-full bg-indigo-50 p-4 text-indigo-500">
                                    <Users size={30} />
                                </div>
                                <h3 className="font-semibold text-slate-900">
                                    No team members found
                                </h3>
                                <p className="mt-2 max-w-sm text-sm text-slate-500">
                                    Add your first team member or change your search filters.
                                </p>
                                <button
                                    onClick={openAddModal}
                                    className="mt-5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    Add Team Member
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[900px] text-left">
                                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold">Member</th>
                                            <th className="px-6 py-4 font-semibold">Position</th>
                                            <th className="px-6 py-4 font-semibold">Department</th>
                                            <th className="px-6 py-4 font-semibold">Status</th>
                                            <th className="px-6 py-4 font-semibold">Joined</th>
                                            <th className="px-6 py-4 text-right font-semibold">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {filteredMembers.map(member => (
                                            <tr
                                                key={member._id}
                                                className="transition hover:bg-slate-50"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                                                            {initials(member.name)}
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-slate-900">
                                                                {member.name}
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {member.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-slate-600">
                                                    {member.position}
                                                </td>

                                                <td className="px-6 py-4 text-sm text-slate-600">
                                                    {member.department}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[member.status] || statusStyles.Inactive}`}>
                                                        {member.status}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-slate-500">
                                                    {formatDate(member.createdAt)}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <ActionButton
                                                            title="View"
                                                            onClick={() => openViewModal(member)}
                                                        >
                                                            <Eye size={16} />
                                                        </ActionButton>

                                                        <ActionButton
                                                            title="Edit"
                                                            onClick={() => openEditModal(member)}
                                                        >
                                                            <Pencil size={16} />
                                                        </ActionButton>

                                                        <ActionButton
                                                            title="Delete"
                                                            danger
                                                            onClick={() => handleDelete(member)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </ActionButton>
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
                            Workspace · Team Management
                        </p>
                    </footer>

                </div>
            </main>

            {/* Add / Edit Modal */}
            {(modal === "add" || modal === "edit") && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
                    <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {modal === "add" ? "Add Team Member" : "Edit Team Member"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter the member's information below.
                                </p>
                            </div>
                            <button
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6">
                            {error && (
                                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField label="Full Name" required>
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                        maxLength={100}
                                        placeholder="Enter full name"
                                        className="form-input"
                                    />
                                </FormField>

                                <FormField label="Email Address" required>
                                    <input
                                        name="email"
                                        type="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                        maxLength={150}
                                        placeholder="name@example.com"
                                        className="form-input"
                                    />
                                </FormField>

                                <FormField label="Job Position" required>
                                    <input
                                        name="position"
                                        value={form.position}
                                        onChange={handleChange}
                                        required
                                        maxLength={100}
                                        placeholder="e.g. Frontend Developer"
                                        className="form-input"
                                    />
                                </FormField>

                                <FormField label="Department" required>
                                    <input
                                        name="department"
                                        value={form.department}
                                        onChange={handleChange}
                                        required
                                        maxLength={100}
                                        placeholder="e.g. Engineering"
                                        className="form-input"
                                    />
                                </FormField>

                                <FormField label="Phone Number">
                                    <input
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        maxLength={25}
                                        placeholder="Enter phone number"
                                        className="form-input"
                                    />
                                </FormField>

                                <FormField label="Location">
                                    <input
                                        name="location"
                                        value={form.location}
                                        onChange={handleChange}
                                        maxLength={100}
                                        placeholder="e.g. Chennai"
                                        className="form-input"
                                    />
                                </FormField>

                                <FormField label="Member Status" required>
                                    <select
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                        className="form-input"
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                        <option value="On Leave">On Leave</option>
                                    </select>
                                </FormField>
                            </div>

                            <div className="mt-7 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                                >
                                    {saving && (
                                        <Loader2 size={16} className="animate-spin" />
                                    )}
                                    {saving
                                        ? "Saving..."
                                        : modal === "add"
                                            ? "Add Member"
                                            : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Modal */}
            {modal === "view" && selectedMember && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <h2 className="text-xl font-bold text-slate-900">
                                Member Details
                            </h2>
                            <button
                                onClick={closeModal}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="mb-6 flex items-center gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-xl font-bold text-indigo-700">
                                    {initials(selectedMember.name)}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">
                                        {selectedMember.name}
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {selectedMember.position}
                                    </p>
                                    <span className={`mt-2 inline-block rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[selectedMember.status] || statusStyles.Inactive}`}>
                                        {selectedMember.status}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <DetailRow
                                    icon={<Mail size={17} />}
                                    label="Email"
                                    value={selectedMember.email}
                                />
                                <DetailRow
                                    icon={<BriefcaseBusiness size={17} />}
                                    label="Department"
                                    value={selectedMember.department}
                                />
                                <DetailRow
                                    icon={<Phone size={17} />}
                                    label="Phone"
                                    value={selectedMember.phone || "Not provided"}
                                />
                                <DetailRow
                                    icon={<MapPin size={17} />}
                                    label="Location"
                                    value={selectedMember.location || "Not provided"}
                                />
                                <DetailRow
                                    icon={<Clock3 size={17} />}
                                    label="Added"
                                    value={formatDate(selectedMember.createdAt)}
                                />
                            </div>

                            <button
                                onClick={() => openEditModal(selectedMember)}
                                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                            >
                                <Pencil size={16} />
                                Edit Member
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Form Input Styles */}
            <style>{`
                .form-input {
                    width: 100%;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    background: #f8fafc;
                    padding: 11px 13px;
                    font-size: 14px;
                    outline: none;
                    transition: 150ms;
                }
                .form-input:focus {
                    border-color: #818cf8;
                    background: white;
                    box-shadow: 0 0 0 3px #e0e7ff;
                }
            `}</style>

        </div>
    );
}

function StatCard({ title, value, icon, color }) {
    const colors = {
        indigo: "bg-indigo-50 text-indigo-600",
        emerald: "bg-emerald-50 text-emerald-600",
        slate: "bg-slate-100 text-slate-600",
        amber: "bg-amber-50 text-amber-600"
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{title}</p>
                <div className={`rounded-xl p-3 ${colors[color]}`}>
                    {icon}
                </div>
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
        </div>
    );
}

function FormField({ label, required, children }) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </span>
            {children}
        </label>
    );
}

function ActionButton({ children, title, onClick, danger = false }) {
    return (
        <button
            type="button"
            title={title}
            aria-label={title}
            onClick={onClick}
            className={`rounded-lg border p-2 transition ${
                danger
                    ? "border-red-100 text-red-500 hover:bg-red-50"
                    : "border-slate-200 text-slate-500 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
            }`}
        >
            {children}
        </button>
    );
}

function DetailRow({ icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <div className="mt-0.5 text-indigo-500">{icon}</div>
            <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-400">{label}</p>
                <p className="mt-1 break-words text-sm font-medium text-slate-700">
                    {value}
                </p>
            </div>
        </div>
    );
}

export default Team;
