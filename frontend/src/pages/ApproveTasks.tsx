import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { 
  LuShieldCheck, 
  LuCheck, 
  LuClipboardCheck, 
  LuSearch, 
  LuArrowLeft, 
  LuFileCheck,
  LuExternalLink
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";

interface Task {
  id: number;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  approved: boolean;
}

export default function ApproveTasks() {
  const nav = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [approvingId, setApprovingId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/tasks/all");
      const data: Task[] = await res.json();
      const pendingApproval = data.filter( (t) => t.status === "COMPLETED" && !t.approved );
      setTasks(pendingApproval);
    } catch {
      toast.error("Failed to load validation queue");
    } finally {
      setLoading(false);
    }
  }

  async function approveTask(taskId: number) {
    if (!window.confirm("Perform final verification and approve this task?")) return;
    setApprovingId(taskId);
    try {
      const res = await fetch(`http://localhost:4000/tasks/${taskId}/approve`, { method: "POST" });
      if (res.ok) {
        toast.success("Task Validated & Archived ✅");
        load();
      } else {
        toast.error("Process synchronization failed");
      }
    } catch {
      toast.error("Network communication failure");
    } finally {
      setApprovingId(null);
    }
  }

  useEffect(() => { load(); }, []);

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
          <div className="bg-emerald-600 text-white p-4 rounded-[1.5rem] shadow-xl shadow-emerald-200">
            <LuClipboardCheck size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Quality Control</h1>
            <p className="text-slate-500 font-medium text-lg leading-relaxed max-lg">
              Perform final verification of completed tasks before archival.
            </p>
          </div>
        </div>

        <div className="relative group">
          <LuSearch className="absolute left-4 top-3.5 text-slate-400" size={18} />
          <input
            placeholder="Search completed queue..."
            className="pl-12 pr-6 py-3 bg-white border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all font-medium text-sm w-full md:w-64 shadow-inner"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading && (
          <div className="py-20 text-center animate-pulse">
            <div className="w-10 h-10 border-2 border-emerald-900 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400 font-black text-xs uppercase tracking-widest">Querying Task Ledger...</p>
          </div>
        )}

        {!loading && tasks.length === 0 && (
          <div className="bg-slate-50 border border-slate-200 border-dashed py-20 rounded-[3rem] text-center">
            <div className="bg-slate-100 p-5 rounded-3xl inline-flex mb-6">
              <LuCheck className="text-slate-300" size={40} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Validation Pipeline Clear</h3>
            <p className="text-slate-400 font-medium italic">No completed tasks are awaiting your approval.</p>
          </div>
        )}

        {tasks.map((t) => (
          <div
            key={t.id}
            className="group relative bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/5 transition-all duration-300 overflow-hidden flex flex-col md:flex-row md:items-start justify-between gap-8"
          >
            {/* Background Hint */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/50 rounded-bl-[4rem] group-hover:scale-[2.5] transition-transform duration-700" />
            
            <div className="relative z-10 flex-1">
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-slate-100 text-slate-400 text-[10px] font-black px-2 py-0.5 rounded-md tracking-tighter font-mono">ID: {t.id}</span>
                <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-100/50 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Completed
                </span>
              </div>
              
              <h2 className="text-2xl font-black text-slate-900 tracking-tight group-hover:text-emerald-700 transition-colors mb-3">{t.title}</h2>
              <p className="text-slate-500 font-medium leading-relaxed max-w-2xl mb-6">{t.description}</p>
              
              <button 
                onClick={() => nav(`/tasks`)} 
                className="flex items-center gap-2 text-slate-400 hover:text-blue-500 font-bold text-[10px] uppercase tracking-widest transition-colors"
                title="View full timeline"
              >
                <LuExternalLink size={14} /> Full Audit Trail
              </button>
            </div>

            <div className="relative z-10 space-y-4 min-w-[220px]">
               <button
                onClick={() => approveTask(t.id)}
                disabled={approvingId === t.id}
                className={`w-full flex items-center justify-center gap-3 py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-500/10 active:scale-[0.98] ${
                  approvingId === t.id
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                }`}
              >
                {approvingId === t.id ? (
                  <>Verifying Payload...</>
                ) : (
                  <>
                    <LuFileCheck size={20} />
                    Approve Task
                  </>
                )}
              </button>
              <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-300 font-black text-[10px] border border-slate-100">
                   QC
                 </div>
                 <p className="text-[10px] font-black text-slate-400 leading-none">Ready for final audit<br/><span className="text-slate-300">Auth Signature Req.</span></p>
              </div>
            </div>
          </div>
        ))}
      </div>

       {/* Security Note */}
       <div className="mt-16 flex items-center justify-center gap-3 text-slate-400">
         <LuShieldCheck size={16} />
         <span className="text-[10px] font-black uppercase tracking-[0.2em]">Final Quality Audit Layer • Secure Validation</span>
       </div>
    </div>
  );
}
