import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../utils/api";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin() {
  const data = await login(email, password);

  if (data.token) {
    // localStorage.setItem("token", data.token);
    // localStorage.setItem("userId", data.userId);  // FIX
    // localStorage.setItem("role", data.role);
    // localStorage.setItem("name", data.name);
    // localStorage.setItem("name", data.user.name); 
    localStorage.setItem("token", data.token);
localStorage.setItem("role", data.role);
localStorage.setItem("userId", data.user.id);
localStorage.setItem("name", data.user.name);   // ⭐ ADD THIS


    if (data.role === "OWNER") {
      nav("/owner-approval");
    } else {
      nav("/dashboard");
    }
  } else {
    alert(data.error);
  }
}

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="bg-white shadow-xl rounded-xl p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-4">Sign In</h1>

        {error && (
          <p className="bg-red-100 text-red-600 p-2 mb-4 rounded">
            {error}
          </p>
        )}

        <input
          type="email"
          placeholder="Email"
          className="w-full p-2 border rounded mb-3"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-2 border rounded mb-5"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          className="bg-blue-600 text-white w-full py-2 rounded hover:bg-blue-700"
        >
          Login
        </button>

        <p className="text-center mt-4">
          No account?{" "}
          <span
            className="text-blue-600 cursor-pointer"
            onClick={() => nav("/register")}
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
}
