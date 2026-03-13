import { Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Desktop = open, Mobile = closed
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* 🔥 Navbar ALWAYS FULL WIDTH & NEVER SHIFTS */}
      <Navbar setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

      {/* 🔥 Body Section (Sidebar + Content) */}
      <div className="flex flex-1 min-h-0">
        {/* Sidebar (Below Navbar) */}
        {sidebarOpen && <Sidebar />}

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
