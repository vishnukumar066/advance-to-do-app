import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import { Bell, LogOut, User, Settings, Menu, Search } from "lucide-react";
import GlobalSearch from "../GlobalSearch";

const Navbar = ({ setSidebarOpen, sidebarOpen }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notification);

  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      navigate("/login");
    }
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 shadow-sm sticky top-0 z-50 w-full">
      <div className="flex items-center gap-3">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition"
        >
          <Menu size={22} />
        </button>

        <h1 className="text-lg md:text-2xl font-bold bg-linear-to-r from-blue-950 to-rose-400 bg-clip-text text-transparent whitespace-nowrap">
          To-Do App
        </h1>
      </div>

      {/* CENTER: GLOBAL SEARCH (Desktop) */}
      <div className="hidden md:flex flex-1 max-w-xl mx-6">
        <div className="relative w-full">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <GlobalSearch />
        </div>
      </div>

      {/* RIGHT: Actions */}
      <div className="flex items-center gap-3 md:gap-5">
        {/* Mobile Search Icon */}
        <button className="md:hidden p-2 rounded-lg hover:bg-gray-100">
          <Search size={22} />
        </button>

        {/* Notifications */}
        <button
          onClick={() => navigate("/notifications")}
          className="relative p-2 rounded-lg hover:bg-gray-100 transition"
        >
          <Bell size={24} className="text-blue-950" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {/* USER MENU */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition"
          >
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-blue-950">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-gray-400 truncate max-w-30">
                {user?.email}
              </p>
            </div>

            <div className="w-9 h-9 rounded-full bg-linear-to-br from-rose-400 to-blue-950 text-white flex items-center justify-center font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          </button>

          {/* DROPDOWN */}
          {showUserMenu && (
            <div className="absolute right-0 mt-3 w-60 bg-white border rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="p-4 border-b bg-gray-50">
                <p className="font-semibold text-blue-950">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>

              <button
                onClick={() => {
                  navigate("/notifications");
                  setShowUserMenu(false);
                }}
                className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center gap-3"
              >
                <Bell size={18} /> Notifications
              </button>

              <button
                onClick={() => {
                  navigate("/activity-log");
                  setShowUserMenu(false);
                }}
                className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center gap-3"
              >
                <User size={18} /> Activity Log
              </button>

              <button
                onClick={() => {
                  navigate("/settings");
                  setShowUserMenu(false);
                }}
                className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center gap-3 border-t"
              >
                <Settings size={18} /> Settings
              </button>

              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-red-500 hover:bg-red-50 flex items-center gap-3 border-t"
              >
                <LogOut size={18} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
