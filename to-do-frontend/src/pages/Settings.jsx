import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Settings as SettingsIcon, Moon, Sun, Lock, User } from "lucide-react";
import toast from "react-hot-toast";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, "Password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export default function Settings() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { isDarkMode } = useSelector((state) => state.theme);
  const [activeTab, setActiveTab] = useState("profile");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data) => {
    try {
      setIsLoading(true);
      // TODO: Dispatch update profile action
      console.log("Update profile:", data);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    try {
      setIsLoading(true);
      // TODO: Dispatch change password action
      console.log("Change password:", data);
      toast.success("Password changed successfully!");
      resetPasswordForm();
    } catch (error) {
      toast.error("Failed to change password");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleDarkMode = () => {
    // TODO: Dispatch toggle dark mode action
    const newMode = !isDarkMode;
    localStorage.setItem("theme", newMode ? "dark" : "light");
    window.document.documentElement.classList.toggle("dark", newMode);
    toast.success(`Switched to ${newMode ? "dark" : "light"} mode`);
  };

  return (
    <div className="min-h-screen bg-slate-300">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <SettingsIcon size={32} className="text-rose-400" />
            <h1 className="text-3xl font-bold text-blue-950">Settings</h1>
          </div>
          <p className="text-stone-400">Manage your account and preferences</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Tabs */}
          <div className="bg-white rounded-lg border border-gray-300 p-4 h-fit">
            <nav className="space-y-2">
              {[
                { id: "profile", label: "Profile", icon: User },
                { id: "security", label: "Security", icon: Lock },
                { id: "theme", label: "Theme", icon: isDarkMode ? Sun : Moon },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? "bg-rose-400 text-white"
                        : "text-blue-950 hover:bg-stone-400"
                    }`}
                  >
                    <Icon size={20} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="md:col-span-3">
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              {/* Profile Tab */}
              {activeTab === "profile" && (
                <div>
                  <h2 className="text-2xl font-bold text-blue-950 mb-6">
                    Profile Information
                  </h2>
                  <form
                    onSubmit={handleProfileSubmit(onProfileSubmit)}
                    className="space-y-6"
                  >
                    <div>
                      <label className="block text-sm font-medium text-blue-950 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        {...registerProfile("name")}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-slate-300 text-blue-950 focus:outline-none focus:ring-2 focus:ring-rose-400"
                      />
                      {profileErrors.name && (
                        <p className="text-red-500 text-xs mt-1">
                          {profileErrors.name.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-blue-950 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        {...registerProfile("email")}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-slate-300 text-blue-950 focus:outline-none focus:ring-2 focus:ring-rose-400"
                      />
                      {profileErrors.email && (
                        <p className="text-red-500 text-xs mt-1">
                          {profileErrors.email.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="px-6 py-2 bg-rose-400 text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity font-medium"
                    >
                      {isLoading ? "Saving..." : "Save Changes"}
                    </button>
                  </form>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === "security" && (
                <div>
                  <h2 className="text-2xl font-bold text-blue-950 mb-6">
                    Security Settings
                  </h2>
                  <form
                    onSubmit={handlePasswordSubmit(onPasswordSubmit)}
                    className="space-y-6"
                  >
                    <div>
                      <label className="block text-sm font-medium text-blue-950 mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        {...registerPassword("currentPassword")}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-slate-300 text-blue-950 focus:outline-none focus:ring-2 focus:ring-rose-400"
                      />
                      {passwordErrors.currentPassword && (
                        <p className="text-red-500 text-xs mt-1">
                          {passwordErrors.currentPassword.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-blue-950 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        {...registerPassword("newPassword")}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-slate-300 text-blue-950 focus:outline-none focus:ring-2 focus:ring-rose-400"
                      />
                      {passwordErrors.newPassword && (
                        <p className="text-red-500 text-xs mt-1">
                          {passwordErrors.newPassword.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-blue-950 mb-2">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        {...registerPassword("confirmPassword")}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-slate-300 text-blue-950 focus:outline-none focus:ring-2 focus:ring-rose-400"
                      />
                      {passwordErrors.confirmPassword && (
                        <p className="text-red-500 text-xs mt-1">
                          {passwordErrors.confirmPassword.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="px-6 py-2 bg-rose-400 text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity font-medium"
                    >
                      {isLoading ? "Updating..." : "Update Password"}
                    </button>
                  </form>
                </div>
              )}

              {/* Theme Tab */}
              {activeTab === "theme" && (
                <div>
                  <h2 className="text-2xl font-bold text-blue-950 mb-6">
                    Theme Preferences
                  </h2>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-stone-400/50 rounded-lg">
                      <div>
                        <p className="font-medium text-blue-950">Dark Mode</p>
                        <p className="text-sm text-stone-400">
                          {isDarkMode
                            ? "Currently enabled"
                            : "Currently disabled"}
                        </p>
                      </div>
                      <button
                        onClick={toggleDarkMode}
                        className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                          isDarkMode
                            ? "bg-rose-400 text-white"
                            : "bg-stone-400 text-blue-950"
                        }`}
                      >
                        {isDarkMode ? "Disable" : "Enable"}
                      </button>
                    </div>

                    <div className="border-t border-gray-300 pt-6">
                      <h3 className="font-medium text-blue-950 mb-3">
                        Theme Preview
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-300 rounded-lg border border-gray-300">
                          <p className="text-xs text-stone-400 mb-2">
                            Light Mode
                          </p>
                          <div className="space-y-2">
                            <div className="h-3 bg-blue-950 rounded w-3/4"></div>
                            <div className="h-2 bg-stone-400 rounded w-full"></div>
                            <div className="h-2 bg-stone-400 rounded w-5/6"></div>
                          </div>
                        </div>
                        <div className="p-4 bg-slate-300 rounded-lg border border-gray-300">
                          <p className="text-xs text-stone-400 mb-2">Theme</p>
                          <div className="space-y-2">
                            <div className="h-3 bg-blue-950 rounded w-3/4"></div>
                            <div className="h-2 bg-stone-400 rounded w-full"></div>
                            <div className="h-2 bg-stone-400 rounded w-5/6"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
