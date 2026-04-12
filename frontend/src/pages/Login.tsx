import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../utils/api";
import { toast } from "react-toastify";
import { LuEye, LuEyeOff, LuMail, LuLock, LuLayoutGrid } from "react-icons/lu";

export default function Login() {
  const nav = useNavigate();
const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  async function handleLogin() {
    if (loggingIn) return;

    if (!email || !password) {
      toast.warning("Please enter email and password");
      return;
    }

    setLoggingIn(true);

    try {
      const data = await login(email, password);

      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("userId", data.user.id);
        localStorage.setItem("name", data.user.name);
        localStorage.setItem("user", JSON.stringify(data.user));

        toast.success("Logged in successfully 🎉");

        if (data.role === "OWNER") {
          nav("/owner-dashboard");
        } else {
          nav("/my-tasks");
        }
      } else {
        toast.error("Invalid credentials");
      }
    } catch {
      toast.error("Login failed");
    } finally {
      setLoggingIn(false);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-blue-50 via-white to-gray-100 flex flex-col items-center justify-center px-4 py-12">
      <div className="mb-10 flex items-center gap-3">
        <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-200">
          <LuLayoutGrid className="text-white" size={28} />
        </div>
        <span className="text-2xl font-black text-gray-900 tracking-tight">
          Workflow<span className="text-blue-600">Hub</span>
        </span>
      </div>

      <div className="bg-white shadow-2xl shadow-blue-100/50 rounded-3xl p-8 sm:p-10 max-w-md w-full border border-gray-100 leading-relaxed">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Welcome Back
          </h1>
          <p className="text-gray-500 mt-2">Please enter your details to sign in</p>
        </div>

        <div className="relative mb-4">
          <LuMail className="absolute left-3 top-3.5 text-gray-400" size={20} />
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        <div className="relative mb-6">
          <LuLock className="absolute left-3 top-3.5 text-gray-400" size={20} />
          <input
            placeholder="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
          <button
            type="button"
            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <LuEyeOff size={22} /> : <LuEye size={22} />}
          </button>
        </div>
        <button
          onClick={handleLogin}
          disabled={loggingIn}
          className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-all active:scale-[0.98] ${
            loggingIn
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 hover:shadow-blue-200"
          }`}
        >
          {loggingIn ? "Signing in..." : "Sign In"}
        </button>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center space-y-3">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <button
              className="text-blue-600 hover:text-blue-700 font-bold transition-colors"
              onClick={() => nav("/register")}
            >
              Join for free
            </button>
          </p>
          <button
            className="text-gray-500 hover:text-blue-600 text-sm font-medium transition-colors block w-full"
            onClick={() => nav("/forgot-password")}
          >
            Forgot your password?
          </button>
        </div>

      </div>
    </div>
  );
}
