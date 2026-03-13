import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { getAccessToken } from "../utils/storage";
import Loader from "../components/ui/Loader";

const PublicRoute = () => {
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  const token = getAccessToken();

  console.log("🌐 PublicRoute Check:", {
    token: token ? "EXISTS" : "MISSING",
    isAuthenticated,
    loading,
  });

  // If loading, show loader
  if (loading) {
    console.log("⏳ Auth is loading, showing loader");
    return <Loader />;
  }

  // If user is authenticated and has a valid token, redirect to dashboard
  if (isAuthenticated && token) {
    console.log("✅ User is authenticated, redirecting to /dashboard");
    return <Navigate to="/dashboard" replace />;
  }

  // Otherwise, allow access to public routes (login, register, etc.)
  console.log("✅ User is not authenticated, rendering public route");
  return <Outlet />;
};

export default PublicRoute;
