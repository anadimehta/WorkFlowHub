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
  LuSend,
  LuTruck,
  LuExternalLink,
  LuBox
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";

type StatusFilter = "ALL" | "PENDING" | "IN_PROGRESS";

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
  externalServices: ExternalService[];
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
  const [subtaskRemarkText, setSubtaskRemarkText] = useState("");
  const [showConfirmComplete, setShowConfirmComplete] = useState(false);
  const [selectedSubtask, setSelectedSubtask] = useState<ExternalService | null>(null);
  
  // For outside help dispatch
  const [showHelpForm, setShowHelpForm] = useState(false);
  const [extCompany, setExtCompany] = useState("");
  const [extTrackId, setExtTrackId] = useState("");
  const [extNotes, setExtNotes] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userIdFromStorage = localStorage.getItem("userId");
  const effectiveUserId = user.id || userIdFromStorage;
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) nav("/login");
    load();
  }, []);

  async function load() {
    if (!effectiveUserId) return;
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:4000/tasks/my/${effectiveUserId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setTasks(data);
      } else {
        setTasks([]);
      }
    } catch {
      toast.error("Network synchronization failed");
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
      setNewRemark("");
      setShowHelpForm(false);
      setSelectedSubtask(null);
    } catch {
      toast.error("Failed to retrieve task data");
    }
  }

  async function updateStatus(taskId: number, newStatus: string) {
    if (!newRemark.trim() && newStatus === selectedTask?.status) {
      toast.warning("Verification remark is mandatory for status updates");
      return;
    }

    setUpdating(true);
    try {
      const res = await fetch(`http://localhost:4000/tasks/${taskId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus, remarks: newRemark })
      });
      if (res.ok) {
        toast.success(`Pipeline updated to ${newStatus}`);
        load();
        setSelectedTask(null);
      }
    } catch {
      toast.error("Internal communication error");
    } finally {
      setUpdating(false);
    }
  }

  async function addGeneralRemark() {
    if (!selectedTask || !newRemark.trim() || updating) return;
    setUpdating(true);
    try {
      const res = await fetch(`http://localhost:4000/tasks/${selectedTask.id}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: null, remarks: newRemark })
      });
      if (res.ok) {
        toast.success("Log Entry Synchronized");
        setNewRemark("");
        refreshDetails();
      }
    } catch {
      toast.error("Failed to append logs");
    } finally {
      setUpdating(false);
    }
  }

  async function submitExternalHelp() {
     if (!selectedTask || !extCompany.trim()) return;
     setUpdating(true);
     try {
       const res = await fetch(`http://localhost:4000/tasks/${selectedTask.id}/external`, {
         method: "POST",
         headers: {
           "Content-Type": "application/json",
           Authorization: `Bearer ${token}`
         },
         body: JSON.stringify({
           companyName: extCompany,
           trackingId: extTrackId,
           updateNotes: extNotes
         })
       });
       if (res.ok) {
         toast.success("External tracking initialized");
         setExtCompany("");
         setExtTrackId("");
         setExtNotes("");
         setShowHelpForm(false);
         refreshDetails();
       }
     } catch {
       toast.error("Dispatch log failed");
     } finally {
       setUpdating(false);
     }
  }

  async function updateSubtaskStatus(subtaskId: number, newStatus: string) {
    setUpdating(true);
    try {
      const res = await fetch(`http://localhost:4000/tasks/subtask-update/${subtaskId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        toast.success(`Subtask updated to ${newStatus}`);
        const updatedSubtask = await res.json();
        setSelectedSubtask(prev => prev ? { ...prev, status: updatedSubtask.external.status } : null);
        load();
        refreshDetails();
      }
    } catch {
      toast.error("Failed to update subtask");
    } finally {
      setUpdating(false);
    }
  }

  async function addSubtaskRemark() {
    if (!selectedSubtask || !subtaskRemarkText.trim() || updating) return;
    setUpdating(true);
    try {
      const res = await fetch(`http://localhost:4000/tasks/external/${selectedSubtask.id}/remark`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: subtaskRemarkText })
      });
      if (res.ok) {
        const data = await res.json();
        toast.success("Subtask log entry synchronized");
        setSelectedSubtask(prev => prev ? { 
          ...prev, 
          remarks: [...(prev.remarks || []), data.remark] 
        } : null);
        setSubtaskRemarkText("");
        load();
      }
    } catch {
      toast.error("Failed to commit subtask log");
    } finally {
      setUpdating(false);
    }
  }

  async function refreshDetails() {
    if (!selectedTask) return;
    const updated = await fetch(`http://localhost:4000/tasks/${selectedTask.id}/details`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const d = await updated.json();
    setSelectedTask(d);
  }

  const filteredTasks = tasks.filter(t => {
    const q = search.toLowerCase();
    const matchesFilter = filter === "ALL" ? true : t.status === filter;
    return matchesFilter && (
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.id.toString().includes(q)
    );
  });

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
           <div className="flex items-center gap-2 mb-2">
             <div className="bg-blue-600 w-2 h-2 rounded-full animate-pulse" />
             <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase">Live Operations</span>
           </div>
           <h1 className="text-4xl font-black text-slate-900 tracking-tight">Active <span className="text-blue-600">Tasks</span></h1>
           <p className="text-slate-500 font-medium text-[16px] mt-1 max-w-lg">
             Manage assigned maintenance cycles and real-time support requests.
           </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative group">
            <LuSearch className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
            <input 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search IDs or keywords..."
              className="pl-12 pr-6 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all text-sm font-bold w-full sm:w-64"
            />
          </div>
          <div className="relative group">
            <LuLayoutGrid className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <select 
              value={filter}
              onChange={e => setFilter(e.target.value as StatusFilter)}
              className="pl-12 pr-10 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-50 appearance-none text-sm font-black text-slate-700 cursor-pointer w-full sm:w-auto"
            >
              <option value="ALL">All Units</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
            </select>
          </div>
        </div>
      </div>

      {loading && tasks.length === 0 && (
        <div className="py-20 text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400 font-black text-xs uppercase tracking-widest">Hydrating Pipeline...</p>
        </div>
      )}

      {/* Grid of Tasks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredTasks.map((t) => (
          <div 
            key={t.id}
            onClick={() => openTask(t)}
            className="group relative bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-2 transition-all duration-500 cursor-pointer overflow-hidden"
          >
             <div className="flex justify-between items-start mb-6">
                <span className="text-[10px] font-black text-slate-300 tracking-widest font-mono p-1 border-b border-slate-50 uppercase">#{t.id}</span>
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-widest ${
                  t.status === 'PENDING' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                }`}>
                  {t.status.replace("_", " ")}
                </span>
             </div>

             <h2 className="text-2xl font-black text-slate-900 group-hover:text-blue-600 transition-colors mb-4 tracking-tight leading-none h-14 line-clamp-2">
               {t.title}
             </h2>
             
             <p className="text-slate-500 text-[15px] font-medium leading-relaxed line-clamp-3 mb-8 min-h-[4.5rem]">
               {t.description}
             </p>

             <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <div className="flex items-center gap-2 text-slate-400 group-hover:text-blue-500 transition-colors">
                   <LuClock size={16} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Sync Active</span>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                   <LuArrowRight size={20} />
                </div>
             </div>

             {/* Background Decoration */}
             <div className="absolute -bottom-10 -right-10 opacity-[0.03] group-hover:opacity-[0.06] transition-all duration-700">
                <LuLayoutGrid size={180} />
             </div>
          </div>
        ))}
      </div>

      {filteredTasks.length === 0 && !loading && (
        <div className="py-32 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
           <LuCheck className="mx-auto text-slate-300 mb-4" size={48} />
           <p className="text-slate-400 font-bold text-lg italic tracking-tight">Your pipeline is currently clear of pending tasks.</p>
        </div>
      )}

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex justify-center items-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl rounded-[3.5rem] shadow-2xl flex flex-col max-h-[90vh] relative overflow-hidden">
            
            {/* Confirmation Overlay for Completion */}
            {showConfirmComplete && (
               <div className="absolute inset-0 z-[60] bg-emerald-600/95 backdrop-blur-xl flex flex-col items-center justify-center text-white p-10 animate-in zoom-in duration-300">
                  <div className="bg-white/20 p-6 rounded-full mb-8">
                     <LuCheck size={64} />
                  </div>
                  <h3 className="text-4xl font-black mb-4">Confirm Completion?</h3>
                  <p className="text-emerald-100 font-bold text-lg mb-12 text-center max-w-md">
                    You are about to mark this task as "Fixed". This will move it to the audit pool for owner approval.
                  </p>
                  <div className="flex gap-4 w-full max-w-md">
                    <button 
                      onClick={() => { setShowConfirmComplete(false); updateStatus(selectedTask.id, 'COMPLETED'); }}
                      className="flex-1 bg-white text-emerald-700 py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl"
                    >
                      Confirm Fixed
                    </button>
                    <button 
                      onClick={() => setShowConfirmComplete(false)}
                      className="flex-1 bg-emerald-700/50 text-white py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest border border-emerald-400/30"
                    >
                      Cancel
                    </button>
                  </div>
               </div>
            )}

            {/* Header */}
            <div className="bg-slate-50/50 p-10 flex justify-between items-center border-b border-slate-100">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Operational Hub • #{selectedTask.id}</span>
                  <div className={`px-4 py-1.5 rounded-full text-[9px] font-black border uppercase tracking-widest ${
                    selectedTask.status === 'PENDING' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                  }`}>
                    {selectedTask.status}
                  </div>
                </div>
                <h2 className="text-4xl font-black text-slate-900 leading-none">{selectedTask.title}</h2>
              </div>
              <button 
                onClick={() => setSelectedTask(null)}
                className="w-14 h-14 bg-white border border-slate-100 rounded-[2rem] flex items-center justify-center text-slate-400 hover:text-red-500 hover:rotate-90 transition-all duration-300 shadow-sm"
              >
                <LuX size={32} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-12 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-10">
                  <section>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                      <LuLayoutGrid size={16} /> Technical Blueprint
                    </h3>
                    <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner">
                      <p className="text-slate-600 font-medium leading-[1.8] text-[16px]">
                        {selectedTask.description}
                      </p>
                    </div>
                  </section>

                  {/* Customer Details */}
                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-6 bg-blue-50/50 rounded-3xl border border-blue-100/50">
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Customer</p>
                        <p className="font-black text-slate-800">{selectedTask.customerName}</p>
                     </div>
                     <div className="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100/50">
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Article</p>
                        <p className="font-black text-slate-800">{selectedTask.articleReceived}</p>
                     </div>
                  </div>

                  <section>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <LuTruck size={16} /> Outside Help (Tier-2)
                      </h3>
                      {!showHelpForm && (
                        <button 
                          onClick={() => setShowHelpForm(true)}
                          className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
                        >
                          + New Dispatch
                        </button>
                      )}
                    </div>

                    {/* Show existing external services */}
                    {selectedTask.externalServices && selectedTask.externalServices.length > 0 && (
                      <div className="grid grid-cols-1 gap-4 mb-6">
                         {selectedTask.externalServices.map(ext => (
                           <button 
                             key={ext.id}
                             onClick={() => setSelectedSubtask(ext)}
                             className="p-6 bg-amber-50 rounded-3xl border border-amber-100 text-left flex justify-between items-center group/ext"
                           >
                             <div>
                               <p className="text-[10px] font-black text-amber-600 uppercase mb-1">{ext.companyName}</p>
                               <div className="flex items-center gap-2">
                                 <span className="text-slate-800 font-black text-sm">{ext.trackingId || 'LOCAL_TRACK'}</span>
                                 <span className="text-[9px] bg-white px-2 py-0.5 rounded border border-amber-200 font-bold">{ext.status}</span>
                               </div>
                             </div>
                             <LuArrowRight size={20} className="text-amber-300 group-hover/ext:translate-x-2 transition-all" />
                           </button>
                         ))}
                      </div>
                    )}

                    {showHelpForm && (
                      <div className="bg-slate-50 p-8 rounded-[2.5rem] border-2 border-blue-100 animate-in slide-in-from-top-4 duration-300">
                        <div className="flex justify-between items-center mb-6">
                           <h4 className="font-black text-slate-900 text-sm">Initialize Provider Tracking</h4>
                           <button onClick={() => setShowHelpForm(false)} className="text-slate-400 hover:text-blue-600 transition-colors">
                              <LuX size={18} />
                           </button>
                        </div>
                        <div className="space-y-4">
                          <input 
                            placeholder="Provider Company Name" 
                            className="w-full bg-white border border-slate-100 p-4 rounded-xl font-bold text-sm focus:ring-2 focus:ring-blue-100 transition-all"
                            value={extCompany}
                            onChange={e => setExtCompany(e.target.value)}
                          />
                          <input 
                            placeholder="Tracking / Ref ID (Optional)" 
                            className="w-full bg-white border border-slate-100 p-4 rounded-xl font-bold text-sm focus:ring-2 focus:ring-blue-100 transition-all"
                            value={extTrackId}
                            onChange={e => setExtTrackId(e.target.value)}
                          />
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Update Notes</label>
                            <textarea 
                              placeholder="Any specific details regarding the dispatch..." 
                              className="w-full bg-white border border-slate-100 p-4 rounded-xl font-bold text-sm focus:ring-2 focus:ring-blue-100 transition-all"
                              rows={3}
                              value={extNotes}
                              onChange={e => setExtNotes(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="mt-8">
                          <button 
                            onClick={submitExternalHelp}
                            disabled={updating || !extCompany.trim()}
                            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2"
                          >
                            {updating ? "Sending..." : <>Initialize Tracking <LuExternalLink size={14} /></>}
                          </button>
                        </div>
                      </div>
                    )}

                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mt-10 mb-6 flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-slate-100">
                      <LuMessageSquare size={16} /> Engineering Vault
                    </h3>

                    {/* Overlay: Subtask Details */}
                    {selectedSubtask && (
                      <div className="absolute inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md p-10 flex flex-col h-full animate-in slide-in-from-bottom-5 duration-300">
                        <div className="flex items-center justify-between mb-10">
                          <div className="flex items-center gap-4">
                            <div className="bg-amber-100 p-3 rounded-2xl text-amber-600">
                              <LuBox size={24} />
                            </div>
                            <div>
                              <h3 className="text-xl font-black text-slate-900">External Subtask</h3>
                              <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Tracking Info & Status</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setSelectedSubtask(null)}
                            className="p-2 hover:bg-amber-100 rounded-xl text-amber-600 transition-colors"
                          >
                            <LuX size={24} />
                          </button>
                        </div>

                        <div className="space-y-8 flex-1 overflow-y-auto pr-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="bg-amber-50/50 p-6 rounded-3xl border border-amber-100/50">
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Company</p>
                                <p className="font-black text-slate-900 text-lg">{selectedSubtask.companyName}</p>
                             </div>
                             <div className="bg-amber-50/50 p-6 rounded-3xl border border-amber-100/50">
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Tracking ID</p>
                                <p className="font-black text-slate-900 text-lg">{selectedSubtask.trackingId || 'UNAVAIL'}</p>
                             </div>
                          </div>

                          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
                             <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-3">Initial Notes</p>
                             <p className="text-slate-600 font-medium leading-relaxed">
                               {selectedSubtask.updateNotes || "No specific log notes provided."}
                             </p>
                          </div>
                          
                          <div className="flex items-center gap-4 bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
                             <LuTruck className="text-emerald-500" size={24} />
                             <div>
                                <p className="text-xs font-black text-emerald-900 uppercase">Current Phase: {selectedSubtask.status}</p>
                                <p className="text-[10px] text-emerald-700 font-bold">Being handled by Tier-2 provider.</p>
                             </div>
                          </div>

                          {/* Subtask Remarks History */}
                          <div className="space-y-4">
                             <div className="flex items-center gap-2 px-2">
                                <LuHistory className="text-amber-500" size={16} />
                                <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Subtask Activity Logs</h4>
                             </div>
                             <div className="space-y-3">
                                {selectedSubtask.remarks && selectedSubtask.remarks.length > 0 ? (
                                   selectedSubtask.remarks.map((r) => (
                                     <div key={r.id} className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
                                       <div className="flex justify-between items-start mb-2">
                                         <p className="text-[11px] font-black text-slate-900">{r.user?.name}</p>
                                         <span className="text-[9px] font-bold text-slate-400">{new Date(r.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                       </div>
                                       <p className="text-xs text-slate-600 font-medium">{r.text}</p>
                                     </div>
                                   ))
                                ) : (
                                   <div className="py-8 bg-slate-50/50 border border-dashed border-slate-200 rounded-3xl text-center">
                                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight italic">No technical logs committed yet.</p>
                                   </div>
                                )}
                             </div>
                          </div>

                          {/* Add Subtask Remark Input */}
                          <div className="pt-4 border-t border-slate-100">
                             <div className="flex gap-2">
                                <input 
                                  value={subtaskRemarkText}
                                  onChange={e => setSubtaskRemarkText(e.target.value)}
                                  placeholder="Type a technical update..."
                                  className="flex-1 bg-slate-50 border border-slate-100 p-4 rounded-2xl text-sm font-bold focus:bg-white transition-all"
                                />
                                <button 
                                  onClick={addSubtaskRemark}
                                  disabled={!subtaskRemarkText.trim() || updating}
                                  className="px-6 bg-amber-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-amber-700 transition-all flex items-center gap-2"
                                >
                                  Add <LuSend size={14} />
                                </button>
                             </div>
                          </div>

                          <div className="pt-4 space-y-3">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Update Progress</p>
                             <div className="flex gap-3">
                                {selectedSubtask.status === "SENT" && (
                                  <button 
                                    onClick={() => updateSubtaskStatus(selectedSubtask.id, "RECEIVED")}
                                    className="flex-1 bg-blue-50 text-blue-600 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-100 transition-all border border-blue-100 flex items-center justify-center gap-2"
                                  >
                                    Mark as Received <LuArrowRight size={14} />
                                  </button>
                                )}
                                {selectedSubtask.status !== "RESOLVED" && (
                                  <button 
                                    onClick={() => updateSubtaskStatus(selectedSubtask.id, "RESOLVED")}
                                    className="flex-1 bg-emerald-50 text-emerald-600 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-100 transition-all border border-emerald-100 flex items-center justify-center gap-2"
                                  >
                                    Mark as Resolved <LuCheck size={14} />
                                  </button>
                                )}
                             </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                </div>

                <div className="space-y-10">
                  <section>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                      <LuHistory size={16} /> Audit Timeline & Logs
                    </h3>
                    <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-slate-200">
                      {selectedTask.remarks.length === 0 ? (
                        <div className="py-20 text-center bg-slate-50/50 rounded-[2.5rem] border border-dashed border-slate-100">
                           <p className="text-slate-400 font-bold italic text-sm">No historical log entries found for this node.</p>
                        </div>
                      ) : (
                        selectedTask.remarks.map((r) => (
                          <div key={r.id} className="relative pl-8 pb-4 group">
                             <div className="absolute left-0 top-2 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-blue-50" />
                             <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-black text-slate-900">{r.user?.name || "System"}</p>
                                <span className="text-[10px] font-bold text-slate-300 font-mono">
                                  {new Date(r.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                             </div>
                             <p className="text-[14px] text-slate-600 font-medium leading-relaxed bg-slate-50 group-hover:bg-blue-50/30 p-4 rounded-2xl border border-slate-50 group-hover:border-blue-100 transition-all">
                                {r.text}
                             </p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="mt-8 pt-8 border-t border-slate-100">
                      <textarea
                        className="w-full bg-slate-50 border border-slate-200 rounded-[2rem] p-6 text-[15px] font-medium focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-500 focus:bg-white transition-all resize-none shadow-sm placeholder:text-slate-300"
                        rows={3}
                        placeholder="Type a technical update or executive remark..."
                        value={newRemark}
                        onChange={e => setNewRemark(e.target.value)}
                      />
                      <div className="flex gap-4 mt-6">
                        <button 
                          onClick={addGeneralRemark}
                          disabled={updating}
                          className="flex-1 bg-white border-2 border-slate-200 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all active:scale-95"
                        >
                          Append Log
                        </button>
                        {selectedTask.status === 'PENDING' ? (
                          <button 
                            onClick={() => updateStatus(selectedTask.id, 'IN_PROGRESS')}
                            disabled={updating}
                            className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95"
                          >
                            Set In Progress
                          </button>
                        ) : selectedTask.status === 'IN_PROGRESS' ? (
                          <button 
                            onClick={() => setShowConfirmComplete(true)}
                            disabled={updating}
                            className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                          >
                            Mark Fixed <LuCheck size={16} />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
