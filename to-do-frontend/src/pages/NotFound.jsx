import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import Button from "../components/ui/Button";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background dark:bg-dark-background flex items-center justify-center px-4">
      <div className="max-w-lg text-center">
        <div className="mb-8">
          <AlertCircle size={80} className="text-rose-400 mx-auto mb-6" />
          <h1 className="text-6xl font-bold text-blue-950 mb-4">404</h1>
          <h2 className="text-3xl font-bold text-blue-950 mb-4">
            Page Not Found
          </h2>
        </div>

        <p className="text-lg text-stone-400 mb-8">
          Oops! The page you're looking for doesn't exist. It might have been
          moved or deleted.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            variant="primary"
            className="text-lg px-8 py-3"
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
          <Button
            variant="outline"
            className="text-lg px-8 py-3"
            onClick={() => navigate("/")}
          >
            Home
          </Button>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 bg-stone-400/20 rounded-lg p-8">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-left hover:opacity-80 transition-opacity"
          >
            <p className="font-semibold text-primary dark:text-dark-primary mb-1">
              Dashboard
            </p>
            <p className="text-sm text-muted dark:text-dark-muted">
              Go to your workspace
            </p>
          </button>
          <button
            onClick={() => navigate("/login")}
            className="text-left hover:opacity-80 transition-opacity"
          >
            <p className="font-semibold text-primary dark:text-dark-primary mb-1">
              Login
            </p>
            <p className="text-sm text-muted dark:text-dark-muted">
              Sign into your account
            </p>
          </button>
          <button
            onClick={() => navigate("/")}
            className="text-left hover:opacity-80 transition-opacity"
          >
            <p className="font-semibold text-primary dark:text-dark-primary mb-1">
              Home
            </p>
            <p className="text-sm text-muted dark:text-dark-muted">
              Back to homepage
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
