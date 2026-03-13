import { useDispatch, useSelector } from "react-redux";
import "./App.css";
import AppRouter from "./routes/AppRouter";
import { Toaster } from "react-hot-toast";
import { useEffect } from "react";
import { getAccessToken } from "./utils/storage";
import { getCurrentUser } from "./features/auth/authSlice";

function App() {
  const dispatch = useDispatch();
  const { mode } = useSelector((state) => state.theme);

  // Initialize theme and auth on app load
  useEffect(() => {
    // Apply theme to document
    const savedTheme = localStorage.getItem("theme") || "light";
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Restore auth session
    const token = getAccessToken();
    if (token) {
      console.log("🔐 Restoring auth session with token");
      dispatch(getCurrentUser()).catch((error) => {
        console.error("⚠️ Session restore failed:", error);
        // Don't force logout - user is still authenticated if they have a token
      });
    }
  }, [dispatch]);

  // Apply theme changes to document
  useEffect(() => {
    if (mode === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [mode]);

  return (
    <div className="page-container">
      <AppRouter />
      <Toaster position="top-right" />
    </div>
  );
}

export default App;
