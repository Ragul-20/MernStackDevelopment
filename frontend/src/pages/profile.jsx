
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    UserRound,
    Mail,
    CalendarDays,
    ShieldCheck,
    IdCard,
    Camera,
    Upload,
    Save,
    LogOut,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

import API from "../components/api";
import { performLogout } from "../utils/auth";

function Profile() {
    const navigate = useNavigate();

    const [userdata, setUserdata] = useState({});
    const [photoUrl, setPhotoUrl] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);

    const [editName, setEditName] = useState("");
    const [editAge, setEditAge] = useState("");

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const fetchProfilePhoto = async () => {
        try {
            const response = await API.get("/users/get-profile-photo");

            if (response.data.success && response.data.imageUrl) {
                setPhotoUrl(response.data.imageUrl);
            }
        } catch (err) {
            console.error("Profile photo fetch:", err);
        }
    };

    useEffect(() => {
        const getdata = async () => {
            try {
                const response = await API.get("/users/getUserById");

                if (response.data.success && response.data.data) {
                    const user = response.data.data;

                    setUserdata(user);
                    setEditName(user.name || "");
                    setEditAge(user.age ?? "");

                    if (user.profilePhotoKey) {
                        await fetchProfilePhoto();
                    }
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load profile."
                );
            } finally {
                setLoading(false);
            }
        };

        getdata();
    }, []);

    const handlePhotoUpload = async (e) => {
        e.preventDefault();

        if (!selectedFile) {
            setError("Please select an image file first.");
            return;
        }

        setError("");
        setMessage("");
        setUploading(true);

        try {
            const formData = new FormData();
            formData.append("profilePhoto", selectedFile);

            const response = await API.post(
                "/users/upload-profile-photo",
                formData
            );

            if (response.data.success) {
                setMessage("Profile photo uploaded successfully.");
                setSelectedFile(null);

                await fetchProfilePhoto();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to upload profile photo."
            );
        } finally {
            setUploading(false);
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");
        setSaving(true);

        try {
            const response = await API.patch(
                "/users/profile",
                {
                    name: editName,
                    age: Number(editAge),
                }
            );

            if (response.data.success) {
                setUserdata(response.data.data);
                setEditName(response.data.data.name || "");
                setEditAge(response.data.data.age ?? "");
                setMessage("Profile updated successfully.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const initials = userdata.name
        ? userdata.name
            .split(" ")
            .filter(Boolean)
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "U";

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-indigo-50 px-4 py-8 sm:px-6 lg:px-10">

            <div className="mx-auto max-w-5xl">

                {/* Top Navigation */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">

                    <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </button>

                    <button
                        type="button"
                        onClick={() => performLogout(navigate)}
                        className="inline-flex w-fit items-center gap-2 rounded-xl border border-red-100 bg-white px-5 py-3 text-sm font-semibold text-red-600 shadow-sm transition hover:bg-red-50"
                    >
                        <LogOut size={17} />
                        Logout
                    </button>

                </div>

                {/* Page Heading */}
                <div className="mb-7">
                    <p className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-2">
                        Account Settings
                    </p>

                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                        My Profile
                    </h1>

                    <p className="mt-2 text-base text-slate-500">
                        Manage your personal information and profile details.
                    </p>
                </div>

                {/* Notifications */}
                {error && (
                    <div
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
                    >
                        <AlertCircle size={20} className="shrink-0 mt-0.5" />
                        <p>{error}</p>
                    </div>
                )}

                {message && (
                    <div
                        role="status"
                        className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700"
                    >
                        <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
                        <p>{message}</p>
                    </div>
                )}

                {loading ? (
                    <div className="rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-sm">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                        <p className="mt-5 text-base font-medium text-slate-500">
                            Loading your profile...
                        </p>
                    </div>
                ) : (
                    <div className="space-y-7">

                        {/* Profile Overview Card */}
                        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50">

                            {/* Card Header */}
                            <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white px-6 py-7 sm:px-9">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-6">

                                    {/* Profile Photo */}
                                    <div className="relative mx-auto sm:mx-0">
                                        {photoUrl ? (
                                            <img
                                                src={photoUrl}
                                                alt="Profile"
                                                className="h-32 w-32 rounded-full border-4 border-white object-cover shadow-lg"
                                            />
                                        ) : (
                                            <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-indigo-100 text-3xl font-bold text-indigo-700 shadow-lg">
                                                {initials}
                                            </div>
                                        )}

                                        <div className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow">
                                            <Camera size={16} />
                                        </div>
                                    </div>

                                    {/* User Name */}
                                    <div className="min-w-0 flex-1 text-center sm:text-left">
                                        <h2 className="break-words text-2xl sm:text-3xl font-bold text-slate-900">
                                            {userdata.name || "User"}
                                        </h2>

                                        <p className="mt-2 break-all text-sm sm:text-base text-slate-500">
                                            {userdata.email || "No email available"}
                                        </p>

                                        <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
                                            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-2 text-xs font-semibold capitalize text-indigo-700">
                                                <ShieldCheck size={15} />
                                                {userdata.role || "user"}
                                            </span>

                                            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-semibold text-emerald-700">
                                                <CheckCircle2 size={15} />
                                                Account Active
                                            </span>
                                        </div>
                                    </div>

                                </div>
                            </div>

                            {/* Profile Photo Upload */}
                            <div className="border-b border-slate-100 px-6 py-7 sm:px-9">

                                <div className="mb-4">
                                    <h3 className="text-lg font-bold text-slate-900">
                                        Profile Photo
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Upload an image to personalize your account.
                                    </p>
                                </div>

                                <form
                                    onSubmit={handlePhotoUpload}
                                    className="flex flex-col sm:flex-row sm:items-center gap-4"
                                >
                                    <div className="min-w-0 flex-1">
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp,image/gif"
                                            onChange={(e) => {
                                                setSelectedFile(
                                                    e.target.files?.[0] || null
                                                );
                                                setError("");
                                                setMessage("");
                                            }}
                                            className="block w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-600 file:mr-4 file:cursor-pointer file:border-0 file:bg-indigo-50 file:px-5 file:py-3 file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                                        />

                                        <p className="mt-2 text-xs text-slate-400">
                                            Supported formats: JPG, PNG, WEBP and GIF.
                                        </p>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={uploading || !selectedFile}
                                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Upload size={17} />
                                        {uploading ? "Uploading..." : "Upload Photo"}
                                    </button>
                                </form>

                                {selectedFile && (
                                    <p className="mt-3 text-sm text-indigo-600">
                                        Selected: {selectedFile.name}
                                    </p>
                                )}

                            </div>

                            {/* Personal Information */}
                            <div className="px-6 py-7 sm:px-9">

                                <div className="mb-6">
                                    <h3 className="text-xl font-bold text-slate-900">
                                        Personal Information
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Your account information.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                    <InfoCard
                                        icon={<UserRound size={20} />}
                                        label="Full Name"
                                        value={userdata.name || "Not available"}
                                    />

                                    <InfoCard
                                        icon={<Mail size={20} />}
                                        label="Email Address"
                                        value={userdata.email || "Not available"}
                                    />

                                    <InfoCard
                                        icon={<CalendarDays size={20} />}
                                        label="Age"
                                        value={userdata.age ?? "Not available"}
                                    />

                                    <InfoCard
                                        icon={<ShieldCheck size={20} />}
                                        label="Account Role"
                                        value={userdata.role || "user"}
                                        capitalize
                                    />

                                    <div className="md:col-span-2">
                                        <InfoCard
                                            icon={<IdCard size={20} />}
                                            label="User ID"
                                            value={userdata._id || "Not available"}
                                            breakAll
                                        />
                                    </div>

                                </div>
                            </div>

                        </section>

                        {/* Edit Profile Card */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-9">

                            <div className="mb-7">
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                    <UserRound size={23} />
                                </div>

                                <h2 className="text-2xl font-bold text-slate-900">
                                    Edit Profile
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    Update your personal information below.
                                </p>
                            </div>

                            <form
                                onSubmit={handleProfileUpdate}
                                className="space-y-6"
                            >

                                {/* Name */}
                                <div>
                                    <label
                                        htmlFor="profile-name"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Full Name
                                    </label>

                                    <div className="relative">
                                        <UserRound
                                            size={20}
                                            className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <input
                                            id="profile-name"
                                            type="text"
                                            minLength={3}
                                            required
                                            value={editName}
                                            onChange={(e) =>
                                                setEditName(e.target.value)
                                            }
                                            placeholder="Enter your full name"
                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-14 pr-5 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>
                                </div>

                                {/* Age */}
                                <div>
                                    <label
                                        htmlFor="profile-age"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Age
                                    </label>

                                    <div className="relative">
                                        <CalendarDays
                                            size={20}
                                            className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <input
                                            id="profile-age"
                                            type="number"
                                            min={18}
                                            max={120}
                                            required
                                            value={editAge}
                                            onChange={(e) =>
                                                setEditAge(e.target.value)
                                            }
                                            placeholder="Enter your age"
                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-14 pr-5 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>
                                </div>

                                {/* Save Button */}
                                <div className="border-t border-slate-100 pt-6">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-indigo-600 px-6 py-4 text-base font-bold text-white shadow-xl shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-52"
                                    >
                                        <Save size={19} />
                                        {saving ? "Saving Changes..." : "Save Changes"}
                                    </button>
                                </div>

                            </form>
                        </section>

                        {/* Bottom Navigation */}
                        <div className="flex justify-center pb-4">
                            <button
                                type="button"
                                onClick={() => navigate("/dashboard")}
                                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
                            >
                                <ArrowLeft size={17} />
                                Return to Dashboard
                            </button>
                        </div>

                    </div>
                )}

                {/* Copyright */}
                <p className="mt-4 text-center text-sm text-slate-400">
                    © {new Date().getFullYear()} Workspace
                </p>

            </div>
        </div>
    );
}

function InfoCard({ icon, label, value, capitalize = false, breakAll = false }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-indigo-200 hover:bg-indigo-50/40">

            <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                    {icon}
                </div>

                <span className="text-sm font-semibold text-slate-500">
                    {label}
                </span>
            </div>

            <p className={`text-base font-bold text-slate-800 ${
                capitalize ? "capitalize" : ""
            } ${breakAll ? "break-all" : "break-words"}`}>
                {value}
            </p>

        </div>
    );
}

export default Profile;
