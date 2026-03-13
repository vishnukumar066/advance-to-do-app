import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { getAccessToken } from "../utils/storage";
import Loader from "../components/ui/Loader";

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  const token = getAccessToken();

  console.log("🔒 ProtectedRoute Check:", {
    token: token ? "EXISTS" : "MISSING",
    isAuthenticated,
    loading,
  });

  // If no token at all, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If token exists but auth is still loading, show loader
  if (loading) {
    return <Loader />;
  }

  // If token exists but not authenticated yet, redirect
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export default ProtectedRoute;
