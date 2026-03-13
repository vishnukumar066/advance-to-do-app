import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch } from "react-redux";
import { verifyOtp } from "../authSlice";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import { resendOtp } from "../authSlice";

const schema = z.object({
  OTP: z.string().length(6, "OTP must be 6 digits"),
});

export default function OtpVerification() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const email = location.state?.email || "";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await dispatch(
        verifyOtp({
          email,
          OTP: parseInt(data.OTP),
        }),
      ).unwrap();
      const successMessage =
        response?.message ||
        response?.data?.message ||
        "Email verified successfully!";
      toast.success(successMessage);
      setTimeout(() => navigate("/dashboard"), 800);
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "OTP verification failed";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      const response = await dispatch(resendOtp({ email })).unwrap();
      const message =
        response?.message ||
        response?.data?.message ||
        "OTP resent to your email";
      toast.success(message);
      setResendTimer(60);
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to resend OTP";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-primary to-blue-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-surface rounded-2xl shadow-2xl p-8">
        <h1 className="text-3xl font-bold text-primary mb-2">Verify Email</h1>
        <p className="text-muted mb-6">Enter the OTP sent to {email}</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              OTP
            </label>
            <Input
              {...register("OTP")}
              type="text"
              placeholder="000000"
              maxLength="6"
              className="text-center text-lg tracking-widest"
            />
            {errors.OTP && (
              <p className="text-accent text-sm mt-1">{errors.OTP.message}</p>
            )}
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Verifying..." : "Verify & Continue"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-muted text-sm mb-3">Didn't receive OTP?</p>
          <button
            type="button"
            onClick={handleResendOTP}
            disabled={resendTimer > 0}
            className="text-accent font-medium hover:underline disabled:opacity-50"
          >
            {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
          </button>
        </div>
      </div>
    </div>
  );
}
