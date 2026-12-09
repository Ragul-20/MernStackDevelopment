import { Link, Outlet, useNavigate } from "react-router-dom";
import { performLogout } from "../../utils/auth";

function Adminlayout() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-white border-b px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-xl font-semibold">Admin Panel!</h1>

                <nav className="flex flex-wrap items-center gap-4">
                    <Link to="/admin/dashboard" className="hover:underline">Dashboard</Link>
                    <Link to="/admin/userDetails" className="hover:underline">User Details</Link>
                    <Link to="/admin/settings" className="hover:underline">Settings</Link>
                    <Link to="/profile" className="hover:underline">My Profile</Link>
                    <button
                        onClick={() => performLogout(navigate)}
                        className="border border-red-600 text-red-600 px-3 py-1 rounded-3xl text-sm cursor-pointer"
                    >
                        Logout
                    </button>
                </nav>
            </header>

            <main className="p-6">
                <Outlet />
            </main>
        </div>
    );
}

export default Adminlayout;
