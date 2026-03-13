import { useNavigate } from "react-router-dom";
import { Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import useAuth from "../../hooks/useAuth";
import { logoutUser } from "../../features/auth/authSlice";
import Button from "../ui/Button";

export default function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn, user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      navigate("/login");
      setIsMenuOpen(false);
    } catch (error) {
      console.error("Logout failed:", error);
      navigate("/login");
    }
  };

  return (
    <header className="bg-surface dark:bg-dark-surface border-b-2 border-border dark:border-dark-border shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <div
          className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => navigate("/")}
        >
          <div className="w-10 h-10 bg-linear-to-br from-primary to-accent rounded-lg flex items-center justify-center text-white font-bold text-lg">
            T
          </div>
          <span className="text-2xl font-bold bg-linear-to-r from-primary to-accent bg-clip-text text-transparent hidden sm:inline">
            TaskFlow
          </span>
        </div>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center gap-6">
          {!isLoggedIn && (
            <>
              <button
                onClick={() => navigate("/")}
                className="text-primary dark:text-dark-primary hover:text-accent dark:hover:text-dark-accent px-3 py-2 rounded-lg hover:bg-primary/5 dark:hover:bg-dark-primary/5 transition-all font-semibold"
              >
                Home
              </button>
              <Button variant="outline" onClick={() => navigate("/login")}>
                Login
              </Button>
              <Button variant="accent" onClick={() => navigate("/register")}>
                Sign Up
              </Button>
            </>
          )}
          {isLoggedIn && (
            <>
              <div className="flex items-center gap-3 px-4 py-2 bg-linear-to-r from-primary/10 to-accent/10 dark:from-dark-primary/10 dark:to-dark-accent/10 rounded-lg border border-primary/20 dark:border-dark-primary/20">
                <div className="w-8 h-8 rounded-full bg-linear-to-br from-accent to-primary flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-primary dark:text-dark-primary">
                    {user?.name || "User"}
                  </span>
                  <span className="text-xs text-muted dark:text-dark-muted truncate max-w-30">
                    {user?.email}
                  </span>
                </div>
              </div>
              <Button
                variant="primary"
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-2"
              >
                <LayoutDashboard size={18} />
                Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="flex items-center gap-2"
              >
                <LogOut size={18} />
                Logout
              </Button>
            </>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-primary dark:text-dark-primary hover:bg-primary/5 dark:hover:bg-dark-primary/5 rounded-lg transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-surface/98 dark:bg-dark-surface/98 backdrop-blur border-t-2 border-border dark:border-dark-border">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-2">
            {!isLoggedIn && (
              <>
                <button
                  onClick={() => {
                    navigate("/");
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-3 text-primary dark:text-dark-primary hover:text-accent dark:hover:text-dark-accent hover:bg-primary/5 dark:hover:bg-dark-primary/5 rounded-lg transition-colors font-semibold"
                >
                  Home
                </button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    navigate("/login");
                    setIsMenuOpen(false);
                  }}
                >
                  Login
                </Button>
                <Button
                  variant="accent"
                  className="w-full"
                  onClick={() => {
                    navigate("/register");
                    setIsMenuOpen(false);
                  }}
                >
                  Sign Up
                </Button>
              </>
            )}
            {isLoggedIn && (
              <>
                <div className="px-4 py-3 bg-primary/5 dark:bg-dark-primary/5 rounded-lg mb-2">
                  <p className="font-semibold text-primary dark:text-dark-primary">
                    {user?.name || "User"}
                  </p>
                  <p className="text-sm text-muted dark:text-dark-muted">
                    {user?.email}
                  </p>
                </div>
                <Button
                  variant="primary"
                  className="w-full flex items-center justify-center gap-2"
                  onClick={() => {
                    navigate("/dashboard");
                    setIsMenuOpen(false);
                  }}
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Button>
                <Button
                  variant="outline"
                  className="w-full flex items-center justify-center gap-2"
                  onClick={handleLogout}
                >
                  <LogOut size={18} />
                  Logout
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
