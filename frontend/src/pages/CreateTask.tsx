import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { 
  LuClipboardPlus, 
  LuWrench, 
  LuUser, 
  LuPhone, 
  LuBox, 
  LuUsers, 
  LuCheck, 
  LuArrowLeft 
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";

interface Worker {
  id: string;
  name: string;
  email: string;
}

interface TaskState {
  title: string;
  description: string;
  assigneeId: string;
  customerName: string;
  customerMobile: string;
  articleReceived: string;
}

export default function CreateTask() {
  const nav = useNavigate();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [createdTaskId, setCreatedTaskId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  const [task, setTask] = useState<TaskState>({
    title: "",
    description: "",
    assigneeId: "",
    customerName: "",
    customerMobile: "",
    articleReceived: ""
  });

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;
    if (name === "customerMobile") {
      if (!/^\d*$/.test(value)) return;
    }
    setTask({ ...task, [name]: value });
  }

  async function loadWorkers() {
    try {
      const res = await fetch("http://localhost:4000/auth/all-workers");
      const data = await res.json();
      setWorkers(data);
    } catch {
      toast.error("Failed to load available staff");
    }
  }

  async function create() {
    if (creating) return;
    if (!task.title || !task.description || !task.assigneeId || !task.customerName || !task.customerMobile || !task.articleReceived) {
      toast.warning("Incomplete form. All job details are required.");
      return;
    }
    if (!/^\d{10}$/.test(task.customerMobile)) {
      toast.error("Invalid contact number. Exactly 10 digits required.");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("http://localhost:4000/tasks/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task)
      });
      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success("Job Entry Logged Successfully 🎉");
        setCreatedTaskId(data.task.id);
        setTask({
          title: "",
          description: "",
          assigneeId: "",
          customerName: "",
          customerMobile: "",
          articleReceived: ""
        });
      }
    } catch {
      toast.error("Communication failure with service hub");
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => { loadWorkers(); }, []);

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6">
      {/* Return to Hub */}
      <button 
        onClick={() => nav(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-slate-900 font-bold text-[11px] uppercase tracking-widest mb-8 transition-colors group"
      >
        <LuArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back to Records
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Action Summary */}
        <div className="lg:col-span-4">
          <div className="sticky top-10">
            <div className="bg-blue-600 text-white w-14 h-14 rounded-[1.25rem] flex items-center justify-center shadow-2xl shadow-blue-200 mb-6">
               <LuWrench size={28} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 leading-tight mb-4">Create a Task</h1>
            <p className="text-slate-500 font-medium leading-relaxed">
              Register a new service request, assign a technician, and document the client's asset details.
            </p>

            <div className="mt-10 space-y-6">
               {[
                 { title: "Service Hub", desc: "Instantly assigned to staff pipeline" },
                 { title: "Client Registry", desc: "Automated contact logging" },
                 { title: "Lifecycle Tracking", desc: "Monitor from Pending to Completed" }
               ].map((item, i) => (
                 <div key={i} className="flex gap-4">
                   <div className="mt-1 w-2 h-2 rounded-full bg-blue-500" />
                   <div>
                     <p className="text-slate-900 font-black text-sm uppercase tracking-tight">{item.title}</p>
                     <p className="text-slate-400 text-xs font-medium">{item.desc}</p>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Right: The Service Form */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] border border-slate-100 overflow-hidden">
            {/* Form Header */}
            <div className="bg-slate-50/50 p-8 border-b border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 tracking-widest uppercase mb-1">Internal Order Form</p>
                <h2 className="text-xl font-black text-slate-900">Task Details</h2>
              </div>
              <LuClipboardPlus className="text-slate-200" size={32} />
            </div>

            <div className="p-8 space-y-8">
              {/* Success Notification */}
              {createdTaskId && (
                <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="bg-emerald-500 text-white p-2 rounded-xl">
                    <LuCheck size={20} />
                  </div>
                  <div>
                    <p className="text-emerald-900 font-bold text-sm tracking-tight text-lg">Task Created Successfully — # {createdTaskId}</p>
                    <p className="text-emerald-600 text-xs font-medium uppercase tracking-widest mt-0.5">Task Logged & Staff Notified</p>
                  </div>
                </div>
              )}

              {/* SECTION 1: CORE DETAILS */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-1.5 h-4 bg-indigo-500 rounded-full" />
                  <h3 className="text-xs font-black text-indigo-900 uppercase tracking-widest">Core Details</h3>
                </div>
                
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider ml-1">Task Title <span className="text-red-400">*</span></label>
                    <input
                      name="title"
                      value={task.title}
                      onChange={handleChange}
                      placeholder="e.g. Battery Replacement / Screen Repair"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-[15px] font-medium focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider ml-1">Defect / Repair Summary <span className="text-red-400">*</span></label>
                    <textarea
                      name="description"
                      value={task.description}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Describe the issue or required service in detail..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-[15px] font-medium focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all resize-none shadow-sm"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: CLIENT REGISTRY */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-1.5 h-4 bg-blue-500 rounded-full" />
                  <h3 className="text-xs font-black text-blue-900 uppercase tracking-widest">Client Credentials</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 relative group">
                    <LuUser className="absolute right-5 top-11 text-slate-200 group-focus-within:text-blue-500" size={16} />
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider ml-1">Customer Full Name</label>
                    <input
                      name="customerName"
                      value={task.customerName}
                      onChange={handleChange}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-[15px] font-medium focus:outline-none focus:ring-4 focus:ring-blue-100 focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-2 relative group">
                    <LuPhone className="absolute right-5 top-11 text-slate-200 group-focus-within:text-blue-500" size={16} />
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider ml-1">Contact Mobile</label>
                    <input
                      name="customerMobile"
                      value={task.customerMobile}
                      onChange={handleChange}
                      maxLength={10}
                      placeholder="10-digit number"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-[15px] font-medium focus:outline-none focus:ring-4 focus:ring-blue-100 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2 relative group">
                  <LuBox className="absolute right-5 top-11 text-slate-200 group-focus-within:text-blue-500" size={16} />
                  <label className="text-xs font-black text-slate-400 uppercase tracking-wider ml-1">Asset Received (Device/Model)</label>
                  <input
                    name="articleReceived"
                    value={task.articleReceived}
                    onChange={handleChange}
                    placeholder="e.g. iPhone 13 Pro / Dell G15 Laptop"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-[15px] font-medium focus:outline-none focus:ring-4 focus:ring-blue-100 focus:bg-white transition-all shadow-sm"
                  />
                </div>
              </div>

              {/* SECTION 3: STAFFING */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-1.5 h-4 bg-violet-500 rounded-full" />
                  <h3 className="text-xs font-black text-violet-900 uppercase tracking-widest">Service Technician</h3>
                </div>

                <div className="space-y-2 relative group">
                  <LuUsers className="absolute right-5 top-11 text-slate-200 group-focus-within:text-violet-500 transition-colors" size={18} />
                  <label className="text-xs font-black text-slate-400 uppercase tracking-wider ml-1">Assign To Personnel <span className="text-red-400">*</span></label>
                  <select
                    name="assigneeId"
                    value={task.assigneeId}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-[15px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-violet-100 focus:bg-white transition-all appearance-none cursor-pointer shadow-sm"
                  >
                    <option value="">Select available staff member...</option>
                    {workers.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} (Tech Email: {w.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* AUTHORIZE ACTION */}
              <div className="pt-10">
                <button
                  onClick={create}
                  disabled={creating}
                  className="w-full py-5 bg-slate-900 hover:bg-slate-800 text-white rounded-[1.5rem] font-black text-sm tracking-[0.2em] uppercase shadow-2xl transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 mt-2"
                >
                  {creating ? "Submitting..." : "Submit Task"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
