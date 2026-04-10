import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { LuMail, LuKey, LuLayoutGrid, LuArrowLeft } from "react-icons/lu";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  async function sendOtp() {
    if (sending) return;
    if (!email.trim()) {
      toast.warning("Registry email required.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("http://localhost:4000/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success("Security sequence initiated. Check your inbox.");
        navigate("/reset-password", { state: { email } });
      }
    } catch {
      toast.error("Internal communication error.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-blue-50 via-white to-gray-100 flex flex-col items-center justify-center p-6 bg-slate-50">
      {/* Branding */}
      <div className="flex items-center gap-3 mb-10 group cursor-default">
        <div className="bg-blue-600 text-white p-2 rounded-xl shadow-lg shadow-blue-200 group-hover:rotate-12 transition-transform duration-500">
          <LuLayoutGrid size={24} />
        </div>
        <h1 className="text-2xl font-black tracking-tighter text-slate-900">
          Workflow<span className="text-blue-600">Hub</span>
        </h1>
      </div>

      <div className="bg-white p-8 md:p-12 rounded-[3.5rem] shadow-[0_48px_96px_-32px_rgba(0,0,0,0.1)] w-full max-w-md border border-white">
        <div className="bg-blue-50 text-blue-600 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner border border-blue-100/50">
          <LuKey size={32} />
        </div>

        <h2 className="text-3xl font-black text-slate-900 tracking-tight text-center mb-3">Recover Access</h2>
        <p className="text-slate-400 font-medium text-[14px] text-center mb-10 leading-relaxed px-4">
          Initiate identity verification by entering your registered personnel email.
        </p>

        <div className="space-y-6">
          <div className="relative group">
            <LuMail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input
              type="email"
              placeholder="Personnel Email"
              className="w-full bg-slate-50 border-2 border-slate-100 pl-14 pr-6 py-4 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-bold text-slate-700 placeholder:text-slate-300 placeholder:font-black placeholder:uppercase placeholder:text-[10px] placeholder:tracking-widest"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button
            onClick={sendOtp}
            disabled={sending}
            className="group flex items-center justify-center gap-3 w-full py-5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs uppercase tracking-[0.25em] transition-all shadow-2xl shadow-slate-200 active:scale-[0.98] disabled:opacity-50"
          >
            {sending ? "Initiating Payload..." : "Send Verification"}
          </button>

          <button 
            onClick={() => navigate("/")}
            className="flex items-center justify-center gap-2 w-full text-slate-400 hover:text-slate-900 font-extrabold text-[10px] uppercase tracking-widest transition-colors py-2"
          >
            <LuArrowLeft size={16} /> Back to Entry Portal
          </button>
        </div>
      </div>

       {/* Security Label */}
       <div className="mt-12 flex items-center gap-3">
         <div className="h-[1px] w-8 bg-slate-200" />
         <p className="text-slate-300 font-black text-[9px] uppercase tracking-[0.25em]">Authorized Recovery Channel</p>
         <div className="h-[1px] w-8 bg-slate-200" />
       </div>
    </div>
  );
}
