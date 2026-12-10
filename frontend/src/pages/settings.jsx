
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    User,
    Lock,
    Bell,
    Palette,
    Save,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Eye,
    EyeOff,
    Settings as SettingsIcon
} from "lucide-react";
import API from "../components/api";
import { getStoredUser, performLogout } from "../utils/auth";

function Settings() {
    const navigate = useNavigate();

    const [userdata] = useState(() => getStoredUser());

    const [activeTab, setActiveTab] = useState("profile");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        age: ""
    });

    const [preferences, setPreferences] = useState({
        theme: "light",
        emailNotifications: true,
        taskReminders: true,
        weeklySummary: false
    });

    const [passwords, setPasswords] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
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

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            setLoading(true);
            setMessage(null);

            const response = await API.get("/settings");

            const data = response.data.data;

            setProfile({
                name: data.profile.name || "",
                email: data.profile.email || "",
                age: data.profile.age ?? ""
            });

            setPreferences({
                theme: data.preferences.theme || "light",
                emailNotifications:
                    data.preferences.emailNotifications ?? true,
                taskReminders: data.preferences.taskReminders ?? true,
                weeklySummary: data.preferences.weeklySummary ?? false
            });
        } catch (error) {
            setMessage({
                type: "error",
                text: error.response?.data?.message ||
                    "Unable to load your settings."
            });
        } finally {
            setLoading(false);
        }
    };

    const showMessage = (type, text) => {
        setMessage({ type, text });
    };

    const handleProfileChange = event => {
        const { name, value } = event.target;

        setProfile(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handlePasswordChange = event => {
        const { name, value } = event.target;

        setPasswords(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handlePreferenceChange = (name, value) => {
        setPreferences(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const saveProfile = async event => {
        event.preventDefault();

        try {
            setSaving(true);
            setMessage(null);

            const response = await API.put("/settings/profile", {
                name: profile.name.trim(),
                email: profile.email.trim(),
                age: Number(profile.age)
            });

            const updatedUser = response.data.data;

            setProfile({
                name: updatedUser.name,
                email: updatedUser.email,
                age: updatedUser.age
            });

            const storedUser = localStorage.getItem("user");

            if (storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser);

                    localStorage.setItem(
                        "user",
                        JSON.stringify({
                            ...parsedUser,
                            ...updatedUser
                        })
                    );
                } catch {
                    // Ignore invalid optional cached user data.
                }
            }

            showMessage("success", "Profile updated successfully.");
        } catch (error) {
            showMessage(
                "error",
                error.response?.data?.message ||
                    "Unable to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const savePassword = async event => {
        event.preventDefault();

        if (passwords.newPassword.length < 8) {
            showMessage(
                "error",
                "New password must contain at least 8 characters."
            );
            return;
        }

        if (passwords.newPassword !== passwords.confirmPassword) {
            showMessage(
                "error",
                "New password and confirmation do not match."
            );
            return;
        }

        try {
            setSaving(true);
            setMessage(null);

            const response = await API.put("/settings/password", passwords);

            setPasswords({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            showMessage(
                "success",
                response.data.message || "Password changed successfully."
            );
        } catch (error) {
            showMessage(
                "error",
                error.response?.data?.message ||
                    "Unable to change your password."
            );
        } finally {
            setSaving(false);
        }
    };

    const savePreferences = async event => {
        event.preventDefault();

        try {
            setSaving(true);
            setMessage(null);

            const response = await API.put(
                "/settings/preferences",
                preferences
            );

            setPreferences(response.data.data);

            showMessage(
                "success",
                "Preferences saved successfully."
            );
        } catch (error) {
            showMessage(
                "error",
                error.response?.data?.message ||
                    "Unable to save preferences."
            );
        } finally {
            setSaving(false);
        }
    };

    const togglePasswordVisibility = field => {
        setShowPasswords(previous => ({
            ...previous,
            [field]: !previous[field]
        }));
    };

    const tabs = [
        { id: "profile", label: "Profile", icon: User },
        { id: "security", label: "Security", icon: Lock },
        { id: "preferences", label: "Preferences", icon: Bell }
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
                                Workspace / Settings
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                Settings
                            </h1>

                            <p className="mt-2 text-sm text-slate-500 sm:text-base">
                                Manage your profile, security and preferences.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/dashboard")}
                            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                            ← Back to Dashboard
                        </button>
                    </header>

                    {/* Welcome Banner */}
                    <section className="mb-8 overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-blue-50 p-7 shadow-sm sm:p-9">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
                                    <SettingsIcon size={14} />
                                    Account Management
                                </span>

                                <h2 className="mt-5 text-2xl font-bold text-slate-900 sm:text-3xl">
                                    Customize your workspace.
                                </h2>

                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                                    Manage your personal information, protect
                                    your account, and customize your workspace
                                    preferences in one place.
                                </p>
                            </div>

                            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-indigo-100 bg-white text-indigo-600 shadow-lg shadow-indigo-100">
                                <SettingsIcon size={38} />
                            </div>
                        </div>
                    </section>

                    {/* Message */}
                    {message && (
                        <div className={`mb-6 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                            message.type === "success"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-red-200 bg-red-50 text-red-700"
                        }`}>
                            {message.type === "success"
                                ? <CheckCircle2 size={19} />
                                : <AlertCircle size={19} />
                            }

                            <span className="flex-1">
                                {message.text}
                            </span>

                            <button
                                type="button"
                                onClick={() => setMessage(null)}
                                className="font-bold"
                                aria-label="Dismiss message"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    {/* Loading */}
                    {loading ? (
                        <div className="flex min-h-[350px] items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="flex items-center gap-3 text-slate-500">
                                <Loader2 size={24} className="animate-spin" />
                                Loading settings...
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-4">

                            {/* SETTINGS TABS */}
                            <aside className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                                <p className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Account Settings
                                </p>

                                {tabs.map(tab => {
                                    const Icon = tab.icon;

                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => {
                                                setActiveTab(tab.id);
                                                setMessage(null);
                                            }}
                                            className={`mb-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                                                activeTab === tab.id
                                                    ? "bg-indigo-50 text-indigo-700"
                                                    : "text-slate-600 hover:bg-slate-50"
                                            }`}
                                        >
                                            <Icon size={18} />
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </aside>

                            {/* SETTINGS CONTENT */}
                            <div className="min-w-0 lg:col-span-3">

                                {/* PROFILE */}
                                {activeTab === "profile" && (
                                    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                                        <div className="border-b border-slate-100 px-6 py-5">
                                            <h2 className="text-lg font-bold text-slate-900">
                                                Profile Information
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Update your personal account details.
                                            </p>
                                        </div>

                                        <form onSubmit={saveProfile} className="space-y-5 p-6">

                                            <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
                                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
                                                    {profile.name
                                                        .split(" ")
                                                        .filter(Boolean)
                                                        .slice(0, 2)
                                                        .map(part => part[0])
                                                        .join("")
                                                        .toUpperCase() || "U"}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-slate-900">
                                                        {profile.name || "Your Name"}
                                                    </p>

                                                    <p className="truncate text-sm text-slate-500">
                                                        {profile.email}
                                                    </p>
                                                </div>
                                            </div>

                                            <SettingsField label="Full Name">
                                                <input
                                                    name="name"
                                                    value={profile.name}
                                                    onChange={handleProfileChange}
                                                    required
                                                    maxLength={100}
                                                    className="settings-input"
                                                    placeholder="Enter your name"
                                                />
                                            </SettingsField>

                                            <SettingsField label="Email Address">
                                                <input
                                                    name="email"
                                                    type="email"
                                                    value={profile.email}
                                                    onChange={handleProfileChange}
                                                    required
                                                    maxLength={150}
                                                    className="settings-input"
                                                    placeholder="Enter your email"
                                                />
                                            </SettingsField>

                                            <SettingsField label="Age">
                                                <input
                                                    name="age"
                                                    type="number"
                                                    min="1"
                                                    max="120"
                                                    step="1"
                                                    value={profile.age}
                                                    onChange={handleProfileChange}
                                                    required
                                                    className="settings-input"
                                                    placeholder="Enter your age"
                                                />
                                            </SettingsField>

                                            <div className="flex justify-end border-t border-slate-100 pt-5">
                                                <button
                                                    type="submit"
                                                    disabled={saving}
                                                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                                                >
                                                    {saving
                                                        ? <Loader2 size={17} className="animate-spin" />
                                                        : <Save size={17} />
                                                    }
                                                    Save Profile
                                                </button>
                                            </div>
                                        </form>
                                    </section>
                                )}

                                {/* SECURITY */}
                                {activeTab === "security" && (
                                    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                                        <div className="border-b border-slate-100 px-6 py-5">
                                            <h2 className="text-lg font-bold text-slate-900">
                                                Password & Security
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Change your password securely.
                                            </p>
                                        </div>

                                        <form onSubmit={savePassword} className="space-y-5 p-6">

                                            <PasswordField
                                                label="Current Password"
                                                name="currentPassword"
                                                value={passwords.currentPassword}
                                                visible={showPasswords.current}
                                                onChange={handlePasswordChange}
                                                onToggle={() => togglePasswordVisibility("current")}
                                            />

                                            <PasswordField
                                                label="New Password"
                                                name="newPassword"
                                                value={passwords.newPassword}
                                                visible={showPasswords.new}
                                                onChange={handlePasswordChange}
                                                onToggle={() => togglePasswordVisibility("new")}
                                            />

                                            <PasswordField
                                                label="Confirm New Password"
                                                name="confirmPassword"
                                                value={passwords.confirmPassword}
                                                visible={showPasswords.confirm}
                                                onChange={handlePasswordChange}
                                                onToggle={() => togglePasswordVisibility("confirm")}
                                            />

                                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                                Your new password must contain at least 8 characters.
                                            </div>

                                            <div className="flex justify-end border-t border-slate-100 pt-5">
                                                <button
                                                    type="submit"
                                                    disabled={saving}
                                                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                                                >
                                                    {saving
                                                        ? <Loader2 size={17} className="animate-spin" />
                                                        : <Lock size={17} />
                                                    }
                                                    Change Password
                                                </button>
                                            </div>
                                        </form>
                                    </section>
                                )}

                                {/* PREFERENCES */}
                                {activeTab === "preferences" && (
                                    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                                        <div className="border-b border-slate-100 px-6 py-5">
                                            <h2 className="text-lg font-bold text-slate-900">
                                                Preferences
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Customize your dashboard experience.
                                            </p>
                                        </div>

                                        <form onSubmit={savePreferences} className="space-y-6 p-6">

                                            {/* Appearance */}
                                            <div>
                                                <div className="mb-4 flex items-center gap-2">
                                                    <Palette size={19} className="text-indigo-500" />

                                                    <h3 className="font-semibold text-slate-900">
                                                        Appearance
                                                    </h3>
                                                </div>

                                                <label className="mb-2 block text-sm text-slate-600">
                                                    Dashboard Theme
                                                </label>

                                                <select
                                                    value={preferences.theme}
                                                    onChange={e =>
                                                        handlePreferenceChange("theme", e.target.value)
                                                    }
                                                    className="settings-input"
                                                >
                                                    <option value="light">Light</option>
                                                    <option value="dark">Dark</option>
                                                    <option value="system">System Default</option>
                                                </select>

                                                <p className="mt-2 text-xs text-slate-400">
                                                    Theme selection is saved as a preference. Applying dark or system styling across the dashboard requires theme support in your app layout.
                                                </p>
                                            </div>

                                            {/* Notifications */}
                                            <div className="border-t border-slate-100 pt-5">
                                                <div className="mb-4 flex items-center gap-2">
                                                    <Bell size={19} className="text-indigo-500" />

                                                    <h3 className="font-semibold text-slate-900">
                                                        Notifications
                                                    </h3>
                                                </div>

                                                <PreferenceToggle
                                                    title="Email Notifications"
                                                    description="Receive account and activity updates by email."
                                                    checked={preferences.emailNotifications}
                                                    onChange={value =>
                                                        handlePreferenceChange("emailNotifications", value)
                                                    }
                                                />

                                                <PreferenceToggle
                                                    title="Task Reminders"
                                                    description="Keep task reminder preferences enabled."
                                                    checked={preferences.taskReminders}
                                                    onChange={value =>
                                                        handlePreferenceChange("taskReminders", value)
                                                    }
                                                />

                                                <PreferenceToggle
                                                    title="Weekly Summary"
                                                    description="Enable your weekly activity summary preference."
                                                    checked={preferences.weeklySummary}
                                                    onChange={value =>
                                                        handlePreferenceChange("weeklySummary", value)
                                                    }
                                                />
                                            </div>

                                            <div className="flex justify-end border-t border-slate-100 pt-5">
                                                <button
                                                    type="submit"
                                                    disabled={saving}
                                                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                                                >
                                                    {saving
                                                        ? <Loader2 size={17} className="animate-spin" />
                                                        : <Save size={17} />
                                                    }
                                                    Save Preferences
                                                </button>
                                            </div>
                                        </form>
                                    </section>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Footer */}
                    <footer className="mt-12 border-t border-slate-200 pt-6 text-center">
                        <p className="text-xs text-slate-400">
                            Workspace · Account Settings
                        </p>
                    </footer>
                </div>
            </main>

            {/* Input Styles */}
            <style>{`
                .settings-input {
                    width: 100%;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    background: #f8fafc;
                    padding: 12px 14px;
                    font-size: 14px;
                    outline: none;
                    transition: 150ms;
                }

                .settings-input:focus {
                    border-color: #818cf8;
                    background: white;
                    box-shadow: 0 0 0 3px #e0e7ff;
                }
            `}</style>
        </div>
    );
}

function SettingsField({ label, children }) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
            </span>

            {children}
        </label>
    );
}

function PasswordField({
    label,
    name,
    value,
    visible,
    onChange,
    onToggle
}) {
    return (
        <SettingsField label={label}>
            <div className="relative">
                <input
                    name={name}
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={onChange}
                    required
                    autoComplete="off"
                    className="settings-input pr-12"
                    placeholder={`Enter ${label.toLowerCase()}`}
                />

                <button
                    type="button"
                    onClick={onToggle}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={visible ? "Hide password" : "Show password"}
                >
                    {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
            </div>
        </SettingsField>
    );
}

function PreferenceToggle({
    title,
    description,
    checked,
    onChange
}) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0">
            <div>
                <p className="text-sm font-semibold text-slate-800">
                    {title}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    {description}
                </p>
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onChange(!checked)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    checked ? "bg-indigo-600" : "bg-slate-300"
                }`}
            >
                <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                        checked ? "left-6" : "left-1"
                    }`}
                />
            </button>
        </div>
    );
}

export default Settings;
