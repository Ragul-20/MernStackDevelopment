import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getDecodedToken } from "../utils/auth";

function ProtectedRoute({ allowedRoles }) {
    const location = useLocation();
    const decoded = getDecodedToken();

    if (!decoded) {
        return <Navigate to="/" replace state={{ from: location }} />;
    }

    if (allowedRoles && !allowedRoles.includes(decoded.role)) {
        const fallbackPath = decoded.role === "admin" ? "/admin/dashboard" : "/dashboard";
        return <Navigate to={fallbackPath} replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
