import { useState } from "react";
import { Chrome } from "lucide-react";
import toast from "react-hot-toast";

export default function OAuthButtons() {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleAuth = async () => {
    try {
      setIsLoading(true);
      const googleRedirectUrl = `${import.meta.env.VITE_API_URL}/auth/google`;
      window.location.href = googleRedirectUrl;
    } catch (error) {
      toast.error("Failed to initiate Google authentication");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        onClick={handleGoogleAuth}
        disabled={isLoading}
        className="w-full px-4 py-2.5 border border-border dark:border-dark-border rounded-lg font-medium text-primary dark:text-dark-primary hover:bg-muted dark:hover:bg-dark-muted transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <Chrome size={18} />
        {isLoading ? "Connecting..." : "Continue with Google"}
      </button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border dark:border-dark-border"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-background dark:bg-dark-background text-muted dark:text-dark-muted">
            Or continue with email
          </span>
        </div>
      </div>
    </div>
  );
}
