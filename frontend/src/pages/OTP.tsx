import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";

export default function OTP() {
  const { state }: any = useLocation();
  const navigate = useNavigate();
  
  const [otp, setOtp] = useState("");

  async function verifyOtp() {
    const res = await fetch("http://localhost:4000/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: state.email, otp })
    });

    const data = await res.json();

    if (data.error) {
      // alert(data.error);
      toast.error("Wrong OTP !")
    } else {
      toast.success("OTP Verified Successfully!")
      navigate("/pending");
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md">
        <h1 className="text-3xl mb-6 font-bold text-center">OTP Verification</h1>

        <input
          className="border p-2 w-full mb-4 rounded"
          placeholder="Enter OTP"
          onChange={(e) => setOtp(e.target.value)}
        />

        <button
          onClick={verifyOtp}
          className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
        >
          Verify OTP
        </button>
      </div>
    </div>
  );
}
