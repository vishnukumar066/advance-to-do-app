import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch } from "react-redux";
import { loginUser } from "../authSlice";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import OAuthButtons from "../../../components/auth/OAuthButtons";

const schema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await dispatch(loginUser(data)).unwrap();
      const successMessage =
        response?.message ||
        response?.data?.message ||
        "Login initiated. Check your email for OTP.";
      toast.success(successMessage);
      navigate("/login-otp-verification", { state: { email: data.email } });
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Login failed";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950/5 to-rose-400/5 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-300 p-8">
        <h1 className="text-3xl font-bold text-blue-950 mb-2">Welcome Back</h1>
        <p className="text-stone-400 mb-6">Sign in to your account</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-blue-950 mb-2">
              Email
            </label>
            <Input
              {...register("email")}
              type="email"
              placeholder="your@email.com"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-950 mb-2">
              Password
            </label>
            <Input
              {...register("password")}
              type="password"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Sending OTP..." : "Login"}
          </Button>
        </form>

        <OAuthButtons />

        <div className="space-y-4 mt-6">
          <p className="text-center text-stone-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-rose-400 font-semibold hover:underline"
            >
              Register
            </Link>
          </p>
          <button
            type="button"
            onClick={() => navigate("/forgot-password")}
            className="w-full text-rose-400 text-sm font-medium hover:underline transition-colors"
          >
            Forgot Password?
          </button>
        </div>
      </div>
    </div>
  );
}
