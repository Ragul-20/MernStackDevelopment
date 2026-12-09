import { useEffect, useState } from "react";
import API from "../../components/api";

function UserDetails() {
    const [userdata, setUserdata] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ name: "", email: "", age: "", role: "user" });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const getdata = async () => {
            try {
                const response = await API.get("/api/users/getUsers");
                if (response.data.success === true) {
                    setUserdata(response.data.data || []);
                } else {
                    setError(response.data.message || "Failed to load users.");
                }
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch users.");
            } finally {
                setLoading(false);
            }
        };
        getdata();
    }, []);

    const startEdit = (user) => {
        setError("");
        setMessage("");
        setEditingId(user._id);
        setEditForm({
            name: user.name || "",
            email: user.email || "",
            age: user.age ?? "",
            role: user.role || "user"
        });
    };

    const handleSave = async (id) => {
        setError("");
        setMessage("");
        setSaving(true);
        try {
            const response = await API.patch("/api/users/updateuserprofile", {
                id,
                name: editForm.name,
                email: editForm.email,
                age: Number(editForm.age),
                role: editForm.role
            });
            if (response.data.success === true) {
                setUserdata((prev) =>
                    prev.map((u) => (u._id === id ? response.data.data : u))
                );
                setEditingId(null);
                setMessage("User updated successfully.");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update user.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading users...</p>;
    }

    return (
        <div className="bg-white p-6 border overflow-x-auto">
            <h1 className="text-xl font-semibold mb-4">Admin DashBoard - Users</h1>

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

            {userdata.length > 0 ? (
                <table className="border w-full text-left">
                    <thead className="border bg-gray-300">
                        <tr>
                            <th className="border px-4 py-2">S.No</th>
                            <th className="border px-4 py-2">User</th>
                            <th className="border px-4 py-2">Name</th>
                            <th className="border px-4 py-2">Email</th>
                            <th className="border px-4 py-2">Age</th>
                            <th className="border px-4 py-2">Role</th>
                            <th className="border px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {userdata.map((user, index) => {
                            const isEditing = editingId === user._id;
                            return (
                                <tr key={user._id} className="border">
                                    <td className="border px-4 py-2">{index + 1}</td>
                                    <td className="border px-4 py-2 text-xs font-mono">{user._id}</td>
                                    <td className="border px-4 py-2">
                                        {isEditing ? (
                                            <input
                                                className="border px-2 py-1 w-full"
                                                value={editForm.name}
                                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                            />
                                        ) : (
                                            user.name
                                        )}
                                    </td>
                                    <td className="border px-4 py-2">
                                        {isEditing ? (
                                            <input
                                                className="border px-2 py-1 w-full"
                                                type="email"
                                                value={editForm.email}
                                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                            />
                                        ) : (
                                            user.email
                                        )}
                                    </td>
                                    <td className="border px-4 py-2">
                                        {isEditing ? (
                                            <input
                                                className="border px-2 py-1 w-20"
                                                type="number"
                                                min={18}
                                                max={120}
                                                value={editForm.age}
                                                onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                                            />
                                        ) : (
                                            user.age
                                        )}
                                    </td>
                                    <td className="border px-4 py-2">
                                        {isEditing ? (
                                            <select
                                                className="border px-2 py-1"
                                                value={editForm.role}
                                                onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                                            >
                                                <option value="user">user</option>
                                                <option value="admin">admin</option>
                                            </select>
                                        ) : (
                                            <span className="capitalize">{user.role || "user"}</span>
                                        )}
                                    </td>
                                    <td className="border px-4 py-2 space-x-2">
                                        {isEditing ? (
                                            <>
                                                <button
                                                    onClick={() => handleSave(user._id)}
                                                    disabled={saving}
                                                    className="bg-black text-white px-3 py-1 text-sm rounded cursor-pointer"
                                                >
                                                    Save
                                                </button>
                                                <button
                                                    onClick={() => setEditingId(null)}
                                                    className="border px-3 py-1 text-sm rounded cursor-pointer"
                                                >
                                                    Cancel
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                onClick={() => startEdit(user)}
                                                className="border border-black px-3 py-1 text-sm rounded cursor-pointer"
                                            >
                                                Edit
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            ) : (
                <p>No user found</p>
            )}
        </div>
    );
}

export default UserDetails;
