import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";

export default function OTP() {
  const { state }: any = useLocation();
  const navigate = useNavigate();

  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);

  async function verifyOtp() {
    if (verifying) return;

    if (!otp.trim()) {
      toast.warning("Please enter OTP");
      return;
    }

    setVerifying(true);

    try {
      const res = await fetch(
        "http://localhost:4000/auth/verify-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: state?.email,
            otp
          })
        }
      );

      const data = await res.json();

      if (data.error) {
        toast.error("Wrong OTP!");
      } else {
        toast.success("OTP verified successfully 🎉");
        navigate("/pending");
      }
    } catch {
      toast.error("OTP verification failed");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-4">
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xl w-full max-w-md">
        <h1 className="text-2xl sm:text-3xl mb-6 font-bold text-center">
          OTP Verification
        </h1>

        <input
          className="border px-4 py-3 w-full mb-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />

        <button
          onClick={verifyOtp}
          disabled={verifying}
          className={`w-full py-3 rounded-lg font-semibold text-white transition ${
            verifying
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {verifying ? "Verifying..." : "Verify OTP"}
        </button>
      </div>
    </div>
  );
}
