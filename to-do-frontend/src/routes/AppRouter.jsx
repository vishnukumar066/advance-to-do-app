import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import OtpVerification from "../features/auth/pages/OtpVerification";
import LoginOtpVerification from "../features/auth/pages/LoginOtpVerification";
import ForgotPassword from "../features/auth/pages/ForgotPassword";
import ResetPassword from "../features/auth/pages/ResetPassword";
import AppLayout from "../components/layout/AppLayout";
import PublicLayout from "../components/layout/PublicLayout";
import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import Dashboard from "../pages/Dashboard";
import WorkspaceDetail from "../pages/WorkspaceDetail";
import BoardDetail from "../pages/BoardDetail";
import Invitations from "../features/invitation/Invitations";
import ActivityLog from "../pages/ActivityLog";
import Settings from "../pages/Settings";
import Notifications from "../pages/Notifications";

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home - Public Route with Header & Footer */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
        </Route>

        {/* Auth Routes - Public Routes (redirect if authenticated) */}
        <Route element={<PublicRoute />}>
          <Route element={<PublicLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/otp-verification" element={<OtpVerification />} />
            <Route
              path="/login-otp-verification"
              element={<LoginOtpVerification />}
            />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Route>
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/workspace/:workspaceId"
              element={<WorkspaceDetail />}
            />
            <Route path="/board/:boardId" element={<BoardDetail />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/invitations" element={<Invitations />} />
            <Route path="/activity-log" element={<ActivityLog />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        {/* 404 Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
