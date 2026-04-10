import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { LuUser, LuMail, LuPhone, LuLock, LuEye, LuEyeOff, LuLayoutGrid } from "react-icons/lu";

export default function Register() {
  const nav = useNavigate();
const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });

  const [registering, setRegistering] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value } = e.target;

    // ✅ Phone: allow only digits
    if (name === "phone" && !/^\d*$/.test(value)) return;

    setForm({ ...form, [name]: value });
  }

  async function handleRegister() {
    if (registering) return;

    if (
      !form.name ||
      !form.email ||
      !form.phone ||
      !form.password
    ) {
      toast.warning("Please fill all fields");
      return;
    }

    if (!/^\d{10}$/.test(form.phone)) {
      toast.error("Phone number must be exactly 10 digits");
      return;
    }

    setRegistering(true);

    try {
      const res = await fetch(
        "http://localhost:4000/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        }
      );

      const data = await res.json();

      if (data.error) {
        toast.error("Enter correct input!");
      } else {
        toast.success("Registration successful 🎉");
        nav("/otp", { state: { email: form.email } });
      }
    } catch {
      toast.error("Registration failed");
    } finally {
      setRegistering(false);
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

      <div className="bg-white shadow-2xl shadow-blue-100/50 rounded-3xl p-8 sm:p-10 max-w-md w-full border border-gray-100 leading-relaxed text-gray-900">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Create Account
          </h1>
          <p className="text-gray-500 mt-2">Join us to start tracking your tasks</p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <LuUser className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="relative">
            <LuMail className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="relative">
            <LuPhone className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              name="phone"
              placeholder="Phone (10 digits)"
              maxLength={10}
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div className="relative">
            <LuLock className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              name="password"
              placeholder="Password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
            />
            <button
              type="button"
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <LuEyeOff size={22} /> : <LuEye size={22} />}
            </button>
          </div>
        </div>

        <button
          onClick={handleRegister}
          disabled={registering}
          className={`w-full mt-8 py-3.5 rounded-xl font-bold text-white shadow-lg transition-all active:scale-[0.98] ${
            registering
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 hover:shadow-blue-200"
          }`}
        >
          {registering ? "Creating Account..." : "Register"}
        </button>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <button
              className="text-blue-600 hover:text-blue-700 font-bold transition-colors"
              onClick={() => nav("/")}
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
