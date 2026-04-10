import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";
import { LuShieldEllipsis, LuLayoutGrid, LuArrowLeft, LuRefreshCw } from "react-icons/lu";

export default function OTP() {
  const { state }: any = useLocation();
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);

  async function verifyOtp() {
    if (verifying) return;
    if (!otp.trim()) {
      toast.warning("Verification payload empty.");
      return;
    }
    setVerifying(true);
    try {
      const res = await fetch("http://localhost:4000/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: state?.email, otp })
      });
      const data = await res.json();
      if (data.error) {
        toast.error("Security mismatch: Incorrect OTP Code");
      } else {
        toast.success("Identity Verified 🎉");
        navigate("/pending");
      }
    } catch {
      toast.error("Internal verification failure");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-50 via-white to-gray-100 flex flex-col items-center justify-center p-6 bg-slate-50">
      {/* Branding */}
      <div className="flex items-center gap-3 mb-10 group cursor-default">
        <div className="bg-blue-600 text-white p-2 rounded-xl shadow-lg shadow-blue-200 group-hover:rotate-12 transition-transform duration-500">
          <LuLayoutGrid size={24} />
        </div>
        <h1 className="text-2xl font-black tracking-tighter text-slate-900">
          Workflow<span className="text-blue-600">Hub</span>
        </h1>
      </div>

      <div className="bg-white p-8 md:p-12 rounded-[3.5rem] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.1)] w-full max-w-md border border-white relative overflow-hidden group">
         {/* Subtle Shine */}
         <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine" />
         
         <div className="relative z-10">
          <div className="bg-blue-50 text-blue-600 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner border border-blue-100/50">
            <LuShieldEllipsis size={32} />
          </div>

          <h2 className="text-3xl font-black text-slate-900 tracking-tight text-center mb-3">Identity Validation</h2>
          <p className="text-slate-400 font-medium text-[14px] text-center mb-10 leading-relaxed">
            Enter the specialized security code transmitted to <br />
            <span className="text-slate-900 font-black">{state?.email || "your registered terminal"}</span>
          </p>

          <div className="space-y-6">
            <div className="relative group">
              <input
                className="w-full bg-slate-50 border-2 border-slate-100 px-6 py-4 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-bold tracking-[0.8em] text-center text-xl placeholder:text-[10px] placeholder:tracking-normal placeholder:font-black placeholder:text-slate-200"
                placeholder="000 000"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
              />
            </div>

            <button
              onClick={verifyOtp}
              disabled={verifying}
              className="w-full flex items-center justify-center gap-3 py-5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-2xl shadow-slate-200 active:scale-[0.98] disabled:opacity-50"
            >
              {verifying ? (
                <>
                  <LuRefreshCw className="animate-spin" size={18} />
                  Analyzing Sequence...
                </>
              ) : (
                "Execute Validation"
              )}
            </button>

            <button 
              onClick={() => navigate("/")}
              className="flex items-center justify-center gap-2 w-full text-slate-400 hover:text-slate-900 font-black text-[10px] uppercase tracking-widest transition-colors py-2"
            >
              <LuArrowLeft size={16} /> Cancel Operation
            </button>
          </div>
         </div>
      </div>

       {/* Security Label */}
       <div className="mt-12 flex items-center gap-3">
         <div className="h-[1px] w-8 bg-slate-200" />
         <p className="text-slate-300 font-black text-[9px] uppercase tracking-[0.25em]">Authorized Encryption Active</p>
         <div className="h-[1px] w-8 bg-slate-200" />
       </div>
    </div>
  );
}
