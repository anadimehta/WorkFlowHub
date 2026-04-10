import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { 
  LuShieldCheck, 
  LuUserCheck, 
  LuUserX, 
  LuSearch, 
  LuArrowLeft, 
  LuCheck, 
  LuShieldAlert 
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
}

export default function Approvals() {
  const nav = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [approvingId, setApprovingId] = useState<number | null>(null);

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/auth/pending-users");
      const data = await res.json();
      setUsers(data);
    } catch {
      toast.error("Failed to load registration queue");
    } finally {
      setLoading(false);
    }
  }

  async function approve(id: number) {
    setApprovingId(id);
    try {
      const res = await fetch(`http://localhost:4000/auth/approve/${id}`, {
        method: "POST"
      });
      if (res.ok) {
        toast.success("Access Granted ✅");
        loadUsers();
      } else {
        toast.error("Authorization sync failed");
      }
    } catch {
      toast.error("Network communication failure");
    } finally {
      setApprovingId(null);
    }
  }

  useEffect(() => { loadUsers(); }, []);

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6">
      {/* HUB RETURN */}
      <button 
        onClick={() => nav(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-slate-900 font-black text-[11px] uppercase tracking-widest mb-10 transition-colors group"
      >
        <LuArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Dashboard Hub
      </button>

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="flex items-center gap-6">
          <div className="bg-slate-900 text-white p-4 rounded-[1.5rem] shadow-xl shadow-slate-200">
            <LuShieldCheck size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Access Control</h1>
            <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-lg">
              Review and authorize pending worker accounts for onboarding.
            </p>
          </div>
        </div>

        <div className="relative group">
          <LuSearch className="absolute left-4 top-3.5 text-slate-400" size={18} />
          <input
            placeholder="Search queue..."
            className="pl-12 pr-6 py-3 bg-white border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium text-sm w-full md:w-64 shadow-inner"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading && (
          <div className="py-20 text-center animate-pulse">
            <div className="w-10 h-10 border-2 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400 font-black text-xs uppercase tracking-widest">Querying Registry...</p>
          </div>
        )}

        {!loading && users.length === 0 && (
          <div className="bg-emerald-50/50 border border-emerald-100 border-dashed py-20 rounded-[3rem] text-center">
            <div className="bg-emerald-500/10 p-5 rounded-3xl inline-flex mb-6">
              <LuCheck className="text-emerald-500" size={40} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Onboarding Queue Clear</h3>
            <p className="text-slate-500 font-medium italic">All pending registrations have been processed.</p>
          </div>
        )}

        {users.map((u) => (
          <div
            key={u.id}
            className="group relative bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-8"
          >
            <div className="flex items-center gap-6">
               <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-400 font-black text-xl group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                  {u.name.charAt(0)}
               </div>
               <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">{u.name}</h2>
                    <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-blue-50 text-blue-500 border border-blue-100/50">Worker Role</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                    <p className="text-slate-400 text-sm font-medium flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-slate-200" /> {u.email} </p>
                    <p className="text-slate-400 text-sm font-medium flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-slate-200" /> {u.phone} </p>
                  </div>
               </div>
            </div>

            <div className="flex items-center gap-4">
              <button 
                className="w-12 h-12 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 group-hover:delay-75"
                title="Decline Registration"
                onClick={() => toast.info("Rejection flow not configured")}
              >
                <LuUserX size={20} />
              </button>
              <button
                onClick={() => approve(u.id)}
                disabled={approvingId === u.id}
                className={`flex items-center gap-3 pl-6 pr-8 py-4 rounded-[1.25rem] font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-blue-500/5 active:scale-[0.98] ${
                  approvingId === u.id
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {approvingId === u.id ? (
                  <>Syncing Authorization...</>
                ) : (
                  <>
                    <LuUserCheck size={18} />
                    Grant Access
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

       {/* Security Note */}
       <div className="mt-16 flex items-center justify-center gap-3 text-slate-400">
         <LuShieldAlert size={16} />
         <span className="text-[10px] font-black uppercase tracking-[0.2em]">Authorized access only • Security auditing enabled</span>
       </div>
    </div>
  );
}
