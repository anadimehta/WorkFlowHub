import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { 
  LuSearch, 
  LuFilter, 
  LuMessageSquare, 
  LuArrowRight, 
  LuX,
  LuClipboardList,
  LuUser,
  LuFileText,
  LuTruck,
  LuHistory,
  LuBox
} from "react-icons/lu";

type StatusFilter = "ALL" | "PENDING" | "IN_PROGRESS" | "COMPLETED";

interface ExternalService {
  id: number;
  companyName: string;
  trackingId?: string;
  status: "SENT" | "RECEIVED" | "RESOLVED";
  updateNotes?: string;
  remarks?: Remark[];
}

interface Remark {
  id: number;
  text: string;
  date: string;
  user: {
    name: string;
    role: "OWNER" | "WORKER";
  };
}

interface Task {
  id: number;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  approved: boolean;
  customerName: string;
  customerMobile: string;
  articleReceived: string;
  assignee?: {
    name: string;
    email: string;
  };
  remarks?: Remark[];
  externalServices?: ExternalService[];
}

export default function TasksOwner() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [remarks, setRemarks] = useState<Remark[]>([]);
  const [newRemark, setNewRemark] = useState("");
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [selectedSubtask, setSelectedSubtask] = useState<ExternalService | null>(null);
  const token = localStorage.getItem("token");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/tasks/all", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setTasks(data);
    } catch {
      toast.error("Failed to load project database");
    } finally {
      setLoading(false);
    }
  }

  async function openTask(task: Task) {
    try {
      const res = await fetch(`http://localhost:4000/tasks/${task.id}/details`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setSelectedTask(data);
      setRemarks(data.remarks || []);
      setNewRemark("");
      setSelectedSubtask(null);
    } catch {
      toast.error("Failed to fetch task audit trail");
    }
  }

  async function addRemark() {
    if (!selectedTask || !newRemark.trim() || updating) {
      toast.warning("Empty logs are not permitted");
      return;
    }
    setUpdating(true);
    try {
      await fetch(`http://localhost:4000/tasks/${selectedTask.id}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: null, remarks: newRemark })
      });
      toast.success("Log Entry Synchronized");
      openTask(selectedTask); 
    } catch {
      toast.error("Internal communication error");
    } finally {
      setUpdating(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filteredTasks = tasks.filter((t) => {
    const matchesFilter = filter === "ALL" ? true : t.status === filter;
    const q = search.toLowerCase();
    return matchesFilter && (
      t.id.toString().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q) ||
      t.customerMobile.includes(q) ||
      t.articleReceived.toLowerCase().includes(q) ||
      (t.assignee?.name.toLowerCase().includes(q) ?? false) ||
      (t.assignee?.email.toLowerCase().includes(q) ?? false)
    );
  });

  const statusStyle = (status: Task["status"]) => {
    switch (status) {
      case "PENDING": return "bg-amber-50 text-amber-600 border-amber-100";
      case "IN_PROGRESS": return "bg-blue-50 text-blue-600 border-blue-100";
      case "COMPLETED": return "bg-emerald-50 text-emerald-600 border-emerald-100";
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12">
        <div>
          <div className="flex items-center gap-3 mb-3">
             <div className="bg-indigo-600 text-white p-2 rounded-xl">
               <LuClipboardList size={22} />
             </div>
             <span className="text-[11px] font-black tracking-[0.25em] text-slate-400 uppercase">Enterprise Archive</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Workforce <span className="text-indigo-600">Overview</span></h1>
          <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-2xl mt-1.5 line-clamp-1">
             Complete real-time ledger of all active project assignments and historical archives.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <div className="relative group flex-grow lg:w-72">
            <LuSearch className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search IDs, titles, names..."
              className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 shadow-sm transition-all text-sm font-bold placeholder:text-slate-300"
            />
          </div>

          <div className="relative group lg:w-44">
            <LuFilter className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as StatusFilter)}
              className="w-full pl-12 pr-10 py-3.5 bg-white border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-50 appearance-none shadow-sm transition-all text-sm font-black text-slate-700 cursor-pointer"
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {loading && (
        <div className="py-20 text-center animate-pulse">
           <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
           <p className="text-slate-400 font-black text-xs uppercase tracking-widest leading-loose">Synchronizing Pipeline Matrix...</p>
        </div>
      )}

      {/* Kanban/List View */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredTasks.map((t) => (
          <div
            key={t.id}
            onClick={() => openTask(t)}
            className="group relative bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/5 hover:-translate-y-2 transition-all duration-500 cursor-pointer flex flex-col h-full overflow-hidden"
          >
             <div className="flex justify-between items-start mb-6">
                <span className="text-[10px] font-black text-slate-300 tracking-widest font-mono p-1 border-b border-slate-50 uppercase">Task Node #{t.id}</span>
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-widest ${statusStyle(t.status)}`}> {t.status.replace("_", " ")} </span>
             </div>

             <h2 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors mb-4 tracking-tight leading-none h-14 line-clamp-2">
               {t.title}
             </h2>
             
             <p className="text-slate-500 text-[15px] font-medium leading-relaxed line-clamp-3 mb-8 min-h-[4.5rem]">
               {t.description}
             </p>

             <div className="mt-auto pt-8 border-t border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <div className="w-9 h-9 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500 border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500">
                      <LuUser size={18} />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-slate-300 uppercase leading-none mb-1">Assignee</p>
                      <p className="text-sm font-black text-slate-900">{t.assignee?.name || "Unassigned"}</p>
                   </div>
                </div>
                <div className="flex items-center gap-2 group-hover:gap-4 transition-all text-indigo-600 font-black text-[11px] uppercase tracking-widest">
                   Audit Hub <LuArrowRight size={16} />
                </div>
             </div>

             {/* Background Decoration */}
             <div className="absolute -bottom-10 -right-10 opacity-[0.03] group-hover:opacity-[0.06] group-hover:-rotate-12 transition-all duration-700">
                <LuClipboardList size={180} />
             </div>
          </div>
        ))}
      </div>

      {/* Details Side-over (Simplified Professional Version) */}
      {selectedTask && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex justify-center items-center p-4 z-50 overflow-hidden">
          <div className="bg-white w-full max-w-3xl rounded-[3rem] shadow-2xl flex flex-col max-h-[90vh] relative animate-in fade-in zoom-in duration-300 overflow-hidden">
            {/* Modal Head */}
            <div className="bg-slate-50/50 p-10 border-b border-slate-100 flex justify-between items-center rounded-t-[3rem]">
              <div>
                 <div className="flex items-center gap-3 mb-2">
                   <span className="text-[10px] font-black text-slate-400 tracking-widest font-mono uppercase">Reference • #{selectedTask.id}</span>
                   <span className={`px-3 py-1 rounded-full text-[9px] font-black border uppercase tracking-widest ${statusStyle(selectedTask.status)}`}> {selectedTask.status} </span>
                 </div>
                 <h2 className="text-3xl font-black text-slate-900 leading-tight mb-2">{selectedTask.title}</h2>
                 <p className="text-indigo-500 font-black text-xs uppercase tracking-widest flex items-center gap-2">
                   <LuUser size={14} /> Assigned to: {selectedTask.assignee?.name || "System"} – {selectedTask.assignee?.email}
                 </p>
              </div>
              <button
                className="w-12 h-12 bg-white border border-slate-100 rounded-3xl flex items-center justify-center text-slate-400 hover:text-red-500 hover:rotate-90 transition-all duration-300 shadow-sm"
                onClick={() => setSelectedTask(null)}
              >
                <LuX size={26} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-10">
              {/* Contextual Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="p-5 rounded-3xl bg-blue-50/40 border border-blue-100 shadow-sm">
                   <p className="text-[10px] font-black text-blue-400 tracking-widest uppercase mb-2">Customer</p>
                   <p className="text-[15px] font-black text-slate-900">{selectedTask.customerName}</p>
                 </div>
                 <div className="p-5 rounded-3xl bg-indigo-50/40 border border-indigo-100 shadow-sm">
                   <p className="text-[10px] font-black text-indigo-400 tracking-widest uppercase mb-2">Contact</p>
                   <p className="text-[15px] font-black text-slate-900">{selectedTask.customerMobile}</p>
                 </div>
                 <div className="p-5 rounded-3xl bg-violet-50/40 border border-violet-100 shadow-sm">
                   <p className="text-[10px] font-black text-violet-400 tracking-widest uppercase mb-2">Item Group</p>
                   <p className="text-[15px] font-black text-slate-900">{selectedTask.articleReceived}</p>
                 </div>
              </div>

              {/* Documentation */}
              <div className="space-y-4">
                 <div className="flex items-center gap-2.5 px-2">
                   <LuFileText className="text-slate-400" size={18} />
                   <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Project Documentation</h3>
                 </div>
                 <div className="bg-slate-50/50 p-8 rounded-[2rem] border border-slate-100 shadow-inner">
                   <p className="text-slate-600 font-medium leading-[1.8] text-[15px]"> {selectedTask.description} </p>
                 </div>
              </div>

              {/* Logs */}
              {selectedTask.externalServices && selectedTask.externalServices.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-slate-100 px-2 pb-6">
                  <div className="flex items-center gap-2.5">
                    <LuTruck className="text-amber-500" size={18} />
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">External Subtasks</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedTask.externalServices.map((ext) => (
                      <button 
                        key={ext.id}
                        onClick={() => setSelectedSubtask(ext)}
                        className="p-5 rounded-3xl bg-amber-50/30 border border-amber-100 hover:bg-amber-50 transition-all text-left flex justify-between items-center group/sub"
                      >
                        <div>
                          <p className="text-[10px] font-black text-amber-600 uppercase mb-1">{ext.companyName}</p>
                          <p className="text-xs font-black text-slate-700">{ext.trackingId || 'No Track ID'}</p>
                        </div>
                        <LuArrowRight size={16} className="text-amber-300 group-hover/sub:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-6 pt-6 border-t border-slate-100 relative">
                {selectedSubtask && (
                  <div className="absolute inset-x-0 -top-10 bottom-0 z-40 bg-white/95 backdrop-blur-md p-2 flex flex-col animate-in slide-in-from-bottom-2 duration-300">
                     <div className="bg-amber-50 p-8 rounded-[2.5rem] border border-amber-100 flex-1 flex flex-col">
                        <div className="flex justify-between items-center mb-8">
                          <div className="flex items-center gap-4">
                             <div className="bg-white p-3 rounded-2xl shadow-sm text-amber-500">
                                <LuBox size={22} />
                             </div>
                             <div>
                                <h4 className="text-lg font-black text-slate-900 leading-none">Subtask Audit</h4>
                                <p className="text-[10px] font-bold text-amber-600 uppercase mt-1">Tier-2 Response Data</p>
                             </div>
                          </div>
                          <button onClick={() => setSelectedSubtask(null)} className="p-2 hover:bg-white rounded-xl text-amber-400">
                            <LuX size={20} />
                          </button>
                        </div>

                        <div className="space-y-6 flex-1 overflow-y-auto pr-2">
                           <div>
                              <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-2">Technical Summary</p>
                              <div className="bg-white/50 p-6 rounded-2xl border border-amber-100/50">
                                 <p className="text-slate-600 font-medium leading-relaxed">{selectedSubtask.updateNotes || "No specific technical notes logged yet."}</p>
                              </div>
                           </div>

                           <div className="grid grid-cols-2 gap-4">
                              <div className="bg-white/50 p-4 rounded-2xl border border-amber-100/50">
                                <p className="text-[9px] font-black text-amber-400 uppercase">Provider</p>
                                <p className="text-sm font-black text-slate-800">{selectedSubtask.companyName}</p>
                              </div>
                              <div className="bg-white/50 p-4 rounded-2xl border border-amber-100/50">
                                <p className="text-[9px] font-black text-amber-400 uppercase">Current Leg</p>
                                <p className="text-sm font-black text-slate-800">{selectedSubtask.status}</p>
                              </div>
                           </div>

                           {/* Subtask Remarks for Owner */}
                           <div className="space-y-4 pt-4">
                              <div className="flex items-center gap-2 px-1">
                                 < LuHistory className="text-amber-500" size={14} />
                                 <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Provider Tracking Logs</h4>
                              </div>
                              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                 {selectedSubtask.remarks && selectedSubtask.remarks.length > 0 ? (
                                    selectedSubtask.remarks.map((r) => (
                                      <div key={r.id} className="bg-white/60 p-5 rounded-3xl border border-amber-100/50 shadow-sm">
                                        <div className="flex justify-between items-start mb-2">
                                          <p className="text-[11px] font-black text-slate-900">{r.user?.name}</p>
                                          <span className="text-[9px] font-bold text-slate-400 font-mono">
                                            {new Date(r.date).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}
                                          </span>
                                        </div>
                                        <p className="text-xs text-slate-600 font-medium leading-relaxed">{r.text}</p>
                                      </div>
                                    ))
                                 ) : (
                                    <div className="py-10 bg-white/30 border border-dashed border-amber-200 rounded-[2rem] text-center">
                                       <p className="text-[10px] font-bold text-amber-500 uppercase italic opacity-60">No technical audit logs documented.</p>
                                    </div>
                                 )}
                              </div>
                           </div>
                        </div>

                        <button 
                          onClick={() => setSelectedSubtask(null)}
                          className="mt-8 w-full py-4 bg-amber-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-amber-200"
                        >
                          Return to Main Ledger
                        </button>
                     </div>
                  </div>
                )}
                <div className="flex items-center gap-2.5 px-2 mb-4">
                   <div className="bg-indigo-100 p-2 rounded-xl">
                      <LuMessageSquare className="text-indigo-600" size={18} />
                   </div>
                   <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Full Audit Ledger</h3>
                </div>
                
                <div className="space-y-6">
                  {remarks.length === 0 ? (
                    <div className="py-12 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[2rem] text-center">
                       <p className="text-slate-400 font-bold italic tracking-tight">No historical logs documented for this node.</p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {remarks.map((r) => (
                        <div key={r.id} className="relative group pl-8 pb-4">
                           <div className="absolute left-0 top-2 w-2.5 h-2.5 rounded-full bg-indigo-500 border-2 border-white ring-4 ring-indigo-50" />
                           <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                 <p className="text-sm font-black text-slate-900 tracking-tight">{r.user.name}</p>
                                 <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border tracking-tighter ${r.user.role === 'OWNER' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                   {r.user.role}
                                 </span>
                              </div>
                              <span className="text-[10px] font-bold text-slate-300 font-mono tracking-tighter">
                                {new Date(r.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                              </span>
                           </div>
                           <p className="text-[14px] text-slate-600 font-medium bg-slate-50 group-hover:bg-white border border-slate-50 group-hover:border-indigo-100 p-4 rounded-2xl group-hover:shadow-sm transition-all">{r.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Remark */}
                  <div className="pt-6 border-t border-slate-100 group/input">
                    <textarea
                      rows={2}
                      value={newRemark}
                      onChange={(e) => setNewRemark(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[1.5rem] p-6 text-[15px] font-medium focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 focus:bg-white transition-all resize-none shadow-sm placeholder:text-slate-300"
                      placeholder="Insert executive note or action directive..."
                    />
                    <button
                      onClick={addRemark}
                      disabled={updating}
                      className="mt-4 w-full py-5 bg-slate-900 hover:bg-slate-800 text-white rounded-[1.25rem] font-black text-xs tracking-[0.2em] uppercase shadow-2xl transition-all active:scale-[0.98] disabled:opacity-30"
                    >
                      {updating ? "Committing Logs..." : "Authorize Log Entry"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
