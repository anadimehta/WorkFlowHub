import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../utils/api";
import { toast } from "react-toastify";

export default function Login() {
  const nav = useNavigate();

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
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="bg-white shadow-xl rounded-xl p-6 sm:p-8 max-w-md w-full">
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-4">
          Sign In
        </h1>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 border rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 border rounded-lg mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <button
          onClick={handleLogin}
          disabled={loggingIn}
          className={`w-full py-3 rounded-lg font-semibold text-white transition ${
            loggingIn
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loggingIn ? "Logging in..." : "Login"}
        </button>

        <p className="text-center mt-4 text-sm">
          No account?{" "}
          <span
            className="text-blue-600 cursor-pointer font-semibold"
            onClick={() => nav("/register")}
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
}
