import { LuClock, LuShieldCheck, LuLayoutGrid, LuArrowLeft } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

export default function Pending() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-50 via-white to-gray-100 flex flex-col items-center justify-center p-6">
      {/* Branding */}
      <div className="flex items-center gap-3 mb-12 animate-in fade-in slide-in-from-top-8 duration-700">
        <div className="bg-blue-600 text-white p-2 rounded-xl shadow-lg shadow-blue-200">
          <LuLayoutGrid size={24} />
        </div>
        <h1 className="text-2xl font-black tracking-tighter text-slate-900">
          Workflow<span className="text-blue-600">Hub</span>
        </h1>
      </div>

      <div className="bg-white/70 backdrop-blur-xl border border-white shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] p-8 md:p-12 rounded-[3rem] text-center max-w-lg w-full relative overflow-hidden group">
        {/* Animated Background Element */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-1000" />
        
        <div className="relative z-10">
          <div className="bg-amber-50 text-amber-500 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner border border-amber-100/50">
            <LuClock size={40} className="animate-pulse" />
          </div>

          <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-4">
            Awaiting Verification
          </h2>

          <div className="space-y-4 mb-10">
            <p className="text-slate-600 font-medium text-lg leading-relaxed px-4">
              Your credentials have been successfully authenticated. Your membership is now in the 
              <span className="text-blue-600 font-bold"> Final Approval Queue</span>.
            </p>
            
            <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 inline-flex items-center gap-3">
               <LuShieldCheck className="text-emerald-500" size={20} />
               <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Enterprise Security Active</p>
            </div>
          </div>

          <p className="text-slate-400 text-sm font-medium mb-12 italic leading-relaxed">
            The system administrator is currently reviewing your registration.
            <br />Please return once access has been authorized.
          </p>

          <button 
            onClick={() => nav("/")}
            className="group flex items-center justify-center gap-3 w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs uppercase tracking-[0.25em] transition-all shadow-xl shadow-slate-200 active:scale-[0.98]"
          >
            <LuArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back to Portal
          </button>
        </div>
      </div>

      {/* Support Info */}
      <p className="mt-12 text-slate-400 font-bold text-[10px] uppercase tracking-[0.3em] flex items-center gap-4">
        <span className="w-8 h-[1px] bg-slate-200" />
        Official Personnel Only
        <span className="w-8 h-[1px] bg-slate-200" />
      </p>
    </div>
  );
}
