
import { useEffect, useState } from "react";
import API from "../../components/api";

function UserDetails() {
    const [userdata, setUserdata] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const getdata = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/users/getuser", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.data.success) {
                    setUserdata(response.data.data);
                } else {
                    setError(response.data.message);
                }

            } catch (error) {
                console.error("Error fetching users:", error);

                setError(
                    error.response?.data?.message ||
                    "Failed to fetch users"
                );
            } finally {
                setLoading(false);
            }
        };

        getdata();
    }, []);

    if (loading) {
        return <h2>Loading users...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    return (
        <div>
            <h1>Admin Dashboard</h1>

            <table>
                <thead>
                    <tr>
                        <th>S.No</th>
                        <th>User ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Age</th>
                    </tr>
                </thead>

                <tbody>
                    {userdata.map((user, index) => (
                        <tr key={user._id}>
                            <td>{index + 1}</td>
                            <td>{user._id}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.age}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default UserDetails;
