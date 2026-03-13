import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch } from "react-redux";
import { forgotPassword } from "../authSlice";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";

const schema = z.object({
  email: z.string().email("Invalid email"),
});

export default function ForgotPassword() {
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
      const response = await dispatch(forgotPassword(data)).unwrap();
      toast.success("Reset link sent to your email!");
      navigate("/login");
    } catch (error) {
      toast.error(error?.message || "Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-primary to-blue-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-surface rounded-2xl shadow-2xl p-8">
        <h1 className="text-3xl font-bold text-primary mb-2">
          Forgot Password
        </h1>
        <p className="text-muted mb-6">
          Enter your email to receive a reset link
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Email
            </label>
            <Input
              {...register("email")}
              type="email"
              placeholder="your@email.com"
            />
            {errors.email && (
              <p className="text-accent text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Sending..." : "Send Reset Link"}
          </Button>
        </form>

        <p className="text-center text-muted mt-6">
          Remember your password?{" "}
          <Link
            to="/login"
            className="text-accent font-semibold hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
