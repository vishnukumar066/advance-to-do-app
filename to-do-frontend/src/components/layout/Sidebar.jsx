import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bell,
  History,
  Inbox,
  Settings,
  X,
} from "lucide-react";
import WorkspaceSwitcher from "../workspace/WorkspaceSwitcher";

const navItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Invitations", path: "/invitations", icon: Inbox },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Activity Log", path: "/activity-log", icon: History },
  { name: "Settings", path: "/settings", icon: Settings },
];

const Sidebar = ({ setOpen }) => {
  return (
    <aside className="w-64 bg-white border-r shadow-sm flex flex-col shrink-0">
      <div className="px-4 py-4 border-b">
        <WorkspaceSwitcher />
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? "bg-red-600 text-white shadow"
                    : "text-gray-700 hover:bg-gray-100"
                }`
              }
            >
              <Icon size={20} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t text-xs text-gray-400 text-center">
        Viraj To-Do App
      </div>
    </aside>
  );
};

export default Sidebar;
