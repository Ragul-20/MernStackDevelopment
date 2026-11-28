
import { Outlet, Link } from "react-router-dom";

function AdminLayout() {
  return (
    <>
      <h1>Admin Layout</h1>
      <Link to="/admin/admindashboard">Dashboard</Link>
      <Link to="/admin/userdetails">User Details</Link>
      <Link to="/admin/adminsettings">Settings</Link>
      <Outlet />
    </>
  );
}

export default AdminLayout;
