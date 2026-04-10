import { useEffect, useState } from "react";
import { 
  LuSearch, 
  LuArrowLeft, 
  LuExternalLink,
  LuLayoutGrid,
  LuCheck,
  LuX
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";

interface Remark {
  id: number;
  text: string;
  date: string;
}

interface Task {
  id: number;
  title: string;
  description: string;
  status: "COMPLETED";
  customerName: string;
  articleReceived: string;
  remarks: Remark[];
}

export default function TaskHistory() {
  const nav = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      if (!userId || !token) {
        setError("Session identity missing. Please login again.");
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        console.log("📜 Fetching history for User:", userId);
        const res = await fetch(`http://localhost:4000/tasks/my/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!res.ok) throw new Error(`Server Sync Error: ${res.status}`);
        
        const data = await res.json();
        console.log("📊 Raw History Data:", data);
        
        // Filter: ONLY COMPLETED
        const completed = data.filter((t: any) => t.status === "COMPLETED");
        setTasks(completed);
        setError("");
      } catch (err: any) {
        console.error("History Load Error:", err);
        setError(err.message || "Failed to establish secure connection to archive server.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [userId, token]);

  const filteredTasks = tasks.filter(t => 
    t.title.toLowerCase().includes(search.toLowerCase()) || 
    t.customerName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => nav(-1)}
            className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 transition-colors shadow-sm"
          >
            <LuArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Service History</h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Worker Archive — Finalized Jobs</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-4">
           <div className="bg-emerald-50 border border-emerald-100 px-6 py-3 rounded-2xl text-emerald-600 flex items-center gap-3">
              <LuCheck size={20} />
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest leading-none">Total Resolved</p>
                <p className="text-xl font-black leading-none mt-1">{tasks.length}</p>
              </div>
           </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="relative mb-8 group">
          <LuSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search archive by job or customer..." 
            className="w-full pl-14 pr-10 py-5 bg-white border border-slate-100 rounded-[2rem] focus:ring-4 focus:ring-emerald-50 transition-all font-bold text-sm shadow-sm"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 p-6 rounded-3xl mb-10 flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
           <div className="bg-red-600 text-white p-2 rounded-xl">
             <LuX size={20} />
           </div>
           <div>
             <p className="text-red-900 font-bold text-sm tracking-tight">Archive Sync Error</p>
             <p className="text-red-600 text-[10px] font-black uppercase tracking-widest mt-0.5">{error}</p>
           </div>
           <button 
             onClick={() => window.location.reload()}
             className="ml-auto bg-white border border-red-200 text-red-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-50 transition-colors shadow-sm"
           >
             Retry Sync
           </button>
        </div>
      )}

      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
               <th className="px-10 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Technician ID</th>
               <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Service Item</th>
               <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Details</th>
               <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status Log</th>
               <th className="px-8 py-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
               [1,2,3].map(i => (
                 <tr key={i} className="animate-pulse">
                   <td colSpan={5} className="px-10 py-8 bg-slate-50/20" />
                 </tr>
               ))
            ) : filteredTasks.length === 0 && !error ? (
               <tr>
                 <td colSpan={5} className="px-10 py-20 text-center text-slate-400 font-bold">No completed history found.</td>
               </tr>
            ) : filteredTasks.map((task) => (
              <tr key={task.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-10 py-8">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                         <LuCheck size={20} />
                      </div>
                      <span className="text-xs font-black text-slate-900 group-hover:text-emerald-600 transition-colors">#{task.id}</span>
                   </div>
                </td>
                <td className="px-8 py-8">
                   <p className="text-sm font-black text-slate-900 leading-tight mb-0.5">{task.title}</p>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{task.customerName}</p>
                </td>
                <td className="px-8 py-8">
                  <div className="flex items-center gap-2">
                    <LuLayoutGrid size={14} className="text-slate-300" />
                    <span className="text-xs font-bold text-slate-600">{task.articleReceived}</span>
                  </div>
                </td>
                <td className="px-8 py-8">
                   <div className="flex items-center gap-2 text-emerald-600 text-[10px] font-black uppercase tracking-widest">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Decommissioned
                   </div>
                   <p className="text-[10px] font-bold text-slate-300 mt-1 uppercase tracking-widest">{task.remarks.length} Audits Logged</p>
                </td>
                <td className="px-8 py-8 text-right">
                   <button 
                    onClick={() => nav(`/my-tasks`)}
                    className="p-3 hover:bg-white hover:text-blue-600 rounded-xl transition-all text-slate-300 border border-transparent hover:border-blue-50 hover:shadow-sm"
                   >
                     <LuExternalLink size={18} />
                   </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
