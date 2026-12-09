import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
            const photoRes = await API.get("/api/users/get-profile-photo");
            if (photoRes.data.success === true && photoRes.data.imageUrl) {
                setPhotoUrl(photoRes.data.imageUrl);
            }
        } catch {
            // No photo uploaded yet or S3 unavailable
        }
    };

    useEffect(() => {
        const getdata = async () => {
            try {
                const response = await API.get("/api/users/getUserById");
                if (response.data.success === true && response.data.data) {
                    const user = response.data.data;
                    setUserdata(user);
                    setEditName(user.name || "");
                    setEditAge(user.age ?? "");
                    if (user.profilePhotoKey) {
                        await fetchProfilePhoto();
                    }
                }
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load profile.");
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
            const response = await API.post("/api/users/upload-profile-photo", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            if (response.data.success === true) {
                setMessage("Profile photo uploaded successfully.");
                setSelectedFile(null);
                await fetchProfilePhoto();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to upload profile photo.");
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
            const response = await API.patch("/api/users/profile", {
                name: editName,
                age: Number(editAge)
            });
            if (response.data.success === true) {
                setUserdata(response.data.data);
                setMessage("Profile updated successfully.");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex justify-center items-center p-4">
            <div className="bg-white border p-8 w-full max-w-md">
                <div className="flex items-center justify-between mb-6">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="text-sm underline cursor-pointer"
                    >
                        Back
                    </button>
                    <h1 className="text-2xl font-semibold text-center">My Profile</h1>
                    <button
                        onClick={() => performLogout(navigate)}
                        className="text-sm text-red-600 underline cursor-pointer"
                    >
                        Logout
                    </button>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm mb-4">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-3 py-2 rounded text-sm mb-4">
                        {message}
                    </div>
                )}

                {loading ? (
                    <p className="text-center text-gray-600">Loading profile...</p>
                ) : (
                    <>
                        <div className="flex flex-col items-center mb-6">
                            {photoUrl ? (
                                <img
                                    src={photoUrl}
                                    alt="Profile"
                                    className="w-24 h-24 rounded-full object-cover border mb-3"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 border mb-3">
                                    No Photo
                                </div>
                            )}

                            <form onSubmit={handlePhotoUpload} className="flex items-center gap-2">
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                    className="text-xs max-w-48"
                                />
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="bg-black text-white text-xs px-3 py-1.5 rounded-3xl disabled:opacity-60 cursor-pointer"
                                >
                                    {uploading ? "Uploading..." : "Upload"}
                                </button>
                            </form>
                        </div>

                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="text-gray-500">Name</label>
                                <p className="text-lg">{userdata.name}</p>
                            </div>
                            <div>
                                <label className="text-gray-500">Email</label>
                                <p className="text-lg">{userdata.email}</p>
                            </div>
                            <div>
                                <label className="text-gray-500">Age</label>
                                <p className="text-lg">{userdata.age}</p>
                            </div>
                            <div>
                                <label className="text-gray-500">Role</label>
                                <p className="text-lg capitalize">{userdata.role || "user"}</p>
                            </div>
                            <div>
                                <label className="text-gray-500">User ID</label>
                                <p className="text-sm break-all">{userdata._id}</p>
                            </div>
                        </div>

                        <form onSubmit={handleProfileUpdate} className="border-t pt-4 space-y-3">
                            <h2 className="font-medium">Update Profile</h2>
                            <div>
                                <label htmlFor="profile-name" className="text-sm text-gray-600">Name</label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    minLength={3}
                                    required
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="border border-black rounded-2xl p-2 w-full"
                                />
                            </div>
                            <div>
                                <label htmlFor="profile-age" className="text-sm text-gray-600">Age</label>
                                <input
                                    id="profile-age"
                                    type="number"
                                    min={18}
                                    max={120}
                                    required
                                    value={editAge}
                                    onChange={(e) => setEditAge(e.target.value)}
                                    className="border border-black rounded-2xl p-2 w-full"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="bg-black text-white rounded-3xl p-2 w-full disabled:opacity-60 cursor-pointer"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}

export default Profile;
