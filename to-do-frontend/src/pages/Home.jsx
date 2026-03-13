import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Users,
  Zap,
  BarChart3,
  Lock,
  Smartphone,
} from "lucide-react";
import Button from "../components/ui/Button";

export default function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: CheckCircle,
      title: "Task Management",
      description:
        "Create, organize, and track tasks with ease using our intuitive interface.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description:
        "Work together seamlessly with real-time updates and member management.",
    },
    {
      icon: Zap,
      title: "Real-time Sync",
      description:
        "Experience instant updates across all devices with Socket.io integration.",
    },
    {
      icon: BarChart3,
      title: "Analytics & Insights",
      description:
        "Track progress with detailed activity logs and workspace statistics.",
    },
    {
      icon: Lock,
      title: "Secure & Private",
      description:
        "Enterprise-grade security with role-based access control and encryption.",
    },
    {
      icon: Smartphone,
      title: "Responsive Design",
      description:
        "Access TaskFlow from any device with our fully responsive interface.",
    },
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-blue-950 mb-6">
            Simplify Your Workflow
          </h1>
          <p className="text-xl text-stone-400 mb-8 max-w-3xl mx-auto">
            TaskFlow is a modern project management tool that helps teams
            collaborate, track progress, and achieve their goals faster.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              variant="primary"
              className="text-lg px-8 py-3"
              onClick={() => navigate("/login")}
            >
              Login
            </Button>
            <Button
              variant="outline"
              className="text-lg px-8 py-3"
              onClick={() => navigate("/register")}
            >
              Create Account
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-stone-400/20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-blue-950 text-center mb-12">
            Powerful Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-lg border border-gray-300 p-6 hover:shadow-lg transition-shadow"
                >
                  <Icon size={32} className="text-rose-400 mb-4" />
                  <h3 className="text-xl font-bold text-blue-950 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-stone-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-blue-950 to-rose-400 rounded-2xl p-12 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-white/90 mb-8 text-lg">
            Join thousands of teams already using TaskFlow to manage their
            projects.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/register")}
              className="px-8 py-3 bg-white text-blue-950 rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              Sign Up Free
            </button>
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-3 border border-white text-white rounded-lg font-semibold hover:bg-white/10 transition-colors"
            >
              Already Have Account?
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-stone-400/20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-rose-400 mb-2">10K+</p>
              <p className="text-stone-400">Active Users</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-rose-400 mb-2">50K+</p>
              <p className="text-stone-400">Tasks Completed</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-rose-400 mb-2">99.9%</p>
              <p className="text-stone-400">Uptime</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
