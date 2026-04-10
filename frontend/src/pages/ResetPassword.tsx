import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { LuKey, LuLock, LuEye, LuEyeOff, LuLayoutGrid } from "react-icons/lu";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email;
const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  async function resetPassword() {
    const res = await fetch("http://localhost:4000/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        otp,
        newPassword
      })
    });

    const data = await res.json();

    if (data.error) {
      alert(data.error);
    } else {
      alert("Password reset successful");
      navigate("/");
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
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Reset Password
          </h2>
          <p className="text-gray-500 mt-2">Enter the OTP sent to your email</p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <LuKey className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              placeholder="Enter OTP"
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
              onChange={(e) => setOtp(e.target.value)}
            />
          </div>

          <div className="relative">
            <LuLock className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
              onChange={(e) => setNewPassword(e.target.value)}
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
          onClick={resetPassword}
          className="w-full mt-8 bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-green-100 transition-all active:scale-[0.98]"
        >
          Reset Password
        </button>
      </div>
    </div>
  );
}
