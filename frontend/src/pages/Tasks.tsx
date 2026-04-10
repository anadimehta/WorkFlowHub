import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { 
  LuSearch, 
  LuMessageSquare, 
  LuClock, 
  LuCheck, 
  LuArrowRight, 
  LuX,
  LuLayoutGrid,
  LuHistory,
  LuSend
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";

type StatusFilter = "ALL" | "PENDING" | "IN_PROGRESS";

interface Remark {
  id: number;
  text: string;
  date: string;
  user?: {
    name: string;
    role: "OWNER" | "WORKER";
  };
}

interface Task {
  id: number;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  customerName: string;
  customerMobile: string;
  articleReceived: string;
  remarks: Remark[];
}

export default function Tasks() {
  const nav = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [newRemark, setNewRemark] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [showConfirmComplete, setShowConfirmComplete] = useState(false);

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:4000/tasks/my/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      // Only show NON-COMPLETED tasks
      const active = data.filter((t: any) => t.status !== "COMPLETED");
      setTasks(active);
      return active;
    } catch {
      toast.error("Failed to load active pipeline");
      return [];
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [userId]);

  function openTask(task: Task) {
    setSelectedTask(task);
    setNewRemark("");
    setShowConfirmComplete(false);
  }

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) || 
                         t.customerName.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "ALL" || t.status === filter;
    return matchesSearch && matchesFilter;
  });

  async function updateStatus(taskId: number, nextStatus: string) {
    setUpdating(true);
    try {
      await fetch(`http://localhost:4000/tasks/${taskId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus, remarks: `Status updated to ${nextStatus.replace('_', ' ')}` })
      });
      toast.success(`Moved to ${nextStatus.replace('_', ' ')}`);
      load();
      if (nextStatus === "COMPLETED") setSelectedTask(null);
    } catch {
      toast.error("Status update failed");
    } finally {
      setUpdating(false);
    }
  }

  async function addRemark() {
    if (!selectedTask || !newRemark.trim() || updating) return;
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
      toast.success("Remark logged");
      setNewRemark("");
      load();
      const updated = await fetch(`http://localhost:4000/tasks/${selectedTask.id}/details`, {
         headers: { Authorization: `Bearer ${token}` }
      }).then(r => r.json());
      setSelectedTask(updated);
    } catch {
      toast.error("Comment dispatch failed");
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl shadow-slate-200">
            <LuLayoutGrid size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Active Tasks</h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Worker Terminal — Assigned Jobs</p>
          </div>
        </div>
        
        <button 
          onClick={() => nav("/my-tasks/history")}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-100 rounded-2xl text-slate-600 hover:text-blue-600 font-black text-[10px] uppercase tracking-widest shadow-sm hover:shadow-lg transition-all"
        >
          <LuHistory size={16} /> View History
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm mb-10 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 group w-full">
          <LuSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search customer or job title..." 
            className="w-full pl-12 pr-6 py-3 bg-slate-50/50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 transition-all font-bold text-sm"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2 p-1.5 bg-slate-50 rounded-2xl w-full md:w-auto overflow-x-auto">
          {(["ALL", "PENDING", "IN_PROGRESS"] as StatusFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap
                ${filter === f ? "bg-white text-blue-600 shadow-sm border border-blue-50" : "text-slate-400 hover:text-slate-600"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Content */}
      {loading && tasks.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="h-64 bg-slate-100 rounded-[2.5rem]" />)}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white rounded-[3rem] p-20 border border-slate-100 text-center">
          <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <LuCheck className="text-slate-200" size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Pipeline Clear</h2>
          <p className="text-slate-400 font-medium max-w-sm mx-auto">No active tasks found matching your filters. Take a break!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTasks.map((task) => (
            <div 
              key={task.id}
              onClick={() => openTask(task)}
              className="group bg-white rounded-[2.5rem] p-8 border border-slate-50 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_80px_-24px_rgba(0,0,0,0.12)] hover:-translate-y-2 transition-all duration-500 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-6">
                <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg border ${
                  task.status === 'PENDING' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                }`}>
                  {task.status.replace('_', ' ')}
                </span>
                <span className="text-[10px] font-black text-slate-200 uppercase tracking-widest">ID #{task.id}</span>
              </div>

              <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors mb-2 leading-tight">
                {task.title}
              </h3>
              <p className="text-slate-400 font-medium text-sm line-clamp-2 mb-8 leading-relaxed">
                {task.description}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Customer</p>
                  <p className="text-xs font-black text-slate-700 truncate">{task.customerName}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Asset</p>
                  <p className="text-xs font-black text-slate-700 truncate">{task.articleReceived}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-blue-600 font-black text-[10px] uppercase tracking-widest group-hover:gap-2 transition-all">
                <span>Engage Task</span>
                <LuArrowRight size={16} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Unified Task Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 sm:px-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setSelectedTask(null)} />
          
          <div className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-[3rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-8 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${selectedTask.status === 'PENDING' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                  <LuClock size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedTask.title}</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Asset Service Authorization</p>
                </div>
              </div>
              <button onClick={() => setSelectedTask(null)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-colors">
                <LuX size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2">
                {/* Left: Info */}
                <div className="p-10 border-b lg:border-b-0 lg:border-r border-slate-100 space-y-10">
                  <section>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Job Summary</h3>
                    <p className="text-slate-600 text-lg font-medium leading-relaxed">{selectedTask.description}</p>
                  </section>

                  <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2">Customer</h4>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <p className="font-black text-slate-700">{selectedTask.customerName}</p>
                        <p className="text-xs font-bold text-slate-400 mt-1">{selectedTask.customerMobile}</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2">Received Asset</h4>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <p className="font-black text-slate-700">{selectedTask.articleReceived}</p>
                        <p className="text-xs font-bold text-slate-400 mt-1">Logged in DB</p>
                      </div>
                    </div>
                  </section>

                  {/* Actions Section */}
                  <section>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 px-1">Pipeline Control</h3>
                    <div className="flex flex-col sm:flex-row gap-4">
                      {selectedTask.status === "PENDING" && (
                        <button 
                          onClick={() => updateStatus(selectedTask.id, "IN_PROGRESS")}
                          disabled={updating}
                          className="flex-1 bg-slate-900 hover:bg-indigo-600 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-xl shadow-indigo-100"
                        >
                          {updating ? "Processing..." : "Start Service"}
                        </button>
                      )}
                      {selectedTask.status === "IN_PROGRESS" && (
                        <button 
                          onClick={() => setShowConfirmComplete(true)}
                          disabled={updating}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-xl shadow-emerald-100"
                        >
                          Mark as Fixed
                        </button>
                      )}
                    </div>
                  </section>
                </div>

                {/* Right: Remarks Area */}
                <div className="bg-slate-50/50 p-10 flex flex-col h-full relative">
                  {showConfirmComplete && (
                    <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-md p-10 flex flex-col items-center justify-center text-center animate-in fade-in duration-300">
                      <div className="bg-emerald-50 text-emerald-600 p-6 rounded-full mb-6">
                        <LuCheck size={48} />
                      </div>
                      <h3 className="text-2xl font-black text-slate-900 mb-2">Archive Job?</h3>
                      <p className="text-slate-400 font-medium text-sm mb-8 max-w-[200px]">This will move the task to history archives. Action cannot be undone.</p>
                      
                      <div className="flex flex-col w-full gap-3">
                        <button 
                          onClick={() => {
                            updateStatus(selectedTask.id, "COMPLETED");
                            setShowConfirmComplete(false);
                          }}
                          className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg"
                        >
                          Yes, Mark Fixed
                        </button>
                        <button 
                          onClick={() => setShowConfirmComplete(false)}
                          className="w-full bg-slate-100 text-slate-500 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <LuMessageSquare size={16} /> Technical Logs
                  </h3>
                  
                  <div className="flex-1 space-y-6 mb-8 max-h-[300px] overflow-y-auto pr-4 scrollbar-hide">
                    {selectedTask.remarks.length === 0 ? (
                      <div className="text-center py-10">
                        <p className="text-slate-300 text-sm font-bold">No logs yet.</p>
                      </div>
                    ) : (
                      selectedTask.remarks.map((r, i) => (
                        <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-full" />
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                              {r.user?.name || "System"}
                            </span>
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">
                              {new Date(r.date).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-slate-500 text-sm leading-relaxed font-medium">{r.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Remark Input */}
                  <div className="relative mt-auto">
                    <textarea 
                      placeholder="Add technical remark..." 
                      className="w-full bg-white border border-slate-100 p-5 rounded-[1.5rem] focus:ring-2 focus:ring-indigo-100 ring-offset-0 transition-all font-medium text-sm pr-16"
                      rows={2}
                      value={newRemark}
                      onChange={e => setNewRemark(e.target.value)}
                    />
                    <button 
                      onClick={addRemark}
                      disabled={updating || !newRemark.trim()}
                      className="absolute right-3 bottom-3 p-3 bg-slate-900 text-white rounded-xl hover:bg-blue-600 transition-all disabled:bg-slate-100 disabled:text-slate-300 shadow-lg"
                    >
                      <LuSend size={18} />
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
