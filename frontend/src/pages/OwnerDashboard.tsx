import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { 
  LuUsers, 
  LuCheck, 
  LuClipboardList, 
  LuPlus, 
  LuArrowRight, 
  LuLayoutGrid,
  LuTrophy,
  LuClock,
  LuClipboardCheck,
  LuFileStack
} from "react-icons/lu";

interface DashboardStats {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  employeeOfMonth: string;
  pendingUsers: number;
}

export default function OwnerDashboard() {
  const nav = useNavigate();
  const userName = localStorage.getItem("name") || "Owner";
  const [stats, setStats] = useState<DashboardStats>({
    totalTasks: 0,
    pendingTasks: 0,
    completedTasks: 0,
    employeeOfMonth: "N/A",
    pendingUsers: 0
  });

  useEffect(() => {
    async function fetchData() {
      try {
        // 1. Fetch All Tasks
        const resTasks = await fetch("http://localhost:4000/tasks/all");
        const tasks = await resTasks.json();

        // 2. Fetch Pending Users
        const resUsers = await fetch("http://localhost:4000/auth/pending-users");
        const users = await resUsers.json();

        if (Array.isArray(tasks)) {
           const total = tasks.length;
           const completed = tasks.filter((t: any) => t.status === "COMPLETED").length;
           const pending = tasks.filter((t: any) => t.status !== "COMPLETED").length;

           // Calculate Employee of the Month
           const completions: Record<string, number> = {};
           tasks.forEach((t: any) => {
             if (t.status === "COMPLETED" && t.assignee?.name) {
               completions[t.assignee.name] = (completions[t.assignee.name] || 0) + 1;
             }
           });

           let topWorker = "N/A";
           let maxCompletions = 0;
           for (const [name, count] of Object.entries(completions)) {
             if (count > maxCompletions) {
               maxCompletions = count;
               topWorker = name;
             }
           }

           setStats({
             totalTasks: total,
             completedTasks: completed,
             pendingTasks: pending,
             employeeOfMonth: topWorker,
             pendingUsers: Array.isArray(users) ? users.length : 0
           });
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      }
    }
    
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const actions = [
    {
      title: "Pending Approvals",
      desc: "Review and authorize new worker accounts joining the platform.",
      route: "/approvals",
      icon: LuUsers,
      colorClass: "bg-blue-50 text-blue-600 border-blue-100",
      accent: "blue",
      stat: stats.pendingUsers > 0 ? `${stats.pendingUsers} Pending` : "Queue Clear"
    },
    {
      title: "Quality Control",
      desc: "Final verification and approval for tasks marked as completed.",
      route: "/approve-tasks",
      icon: LuCheck,
      colorClass: "bg-emerald-50 text-emerald-600 border-emerald-100",
      accent: "emerald",
      stat: "Verification"
    },
    {
      title: "Workforce Overview",
      desc: "Comprehensive view of all active and historical project tasks.",
      route: "/tasks",
      icon: LuClipboardList,
      colorClass: "bg-indigo-50 text-indigo-600 border-indigo-100",
      accent: "indigo",
      stat: `${stats.totalTasks} Total`
    },
    {
      title: "Create a Task",
      desc: "Create and assign new tasks to available workforce members.",
      route: "/create-task",
      icon: LuPlus,
      colorClass: "bg-violet-50 text-violet-600 border-violet-100",
      accent: "violet",
      stat: "Submit"
    }
  ];

  const gridStats = [
    { label: "Total Tasks", val: stats.totalTasks, sub: "Historical Records", icon: LuFileStack, color: "text-blue-500" },
    { label: "Completed", val: stats.completedTasks, sub: "Successfully Finalized", icon: LuClipboardCheck, color: "text-emerald-500" },
    { label: "Pending", val: stats.pendingTasks, sub: "In-Queue / Dispatch", icon: LuClock, color: "text-amber-500" },
    { label: "Top Performer", val: stats.employeeOfMonth, sub: "Most Completed Jobs", icon: LuTrophy, color: "text-indigo-500" }
  ];

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="relative mb-16">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl shadow-slate-200">
            <LuLayoutGrid size={24} />
          </div>
          <div className="h-[2px] w-12 bg-slate-100 rounded-full" />
          <span className="text-[11px] font-black tracking-[0.3em] text-slate-400 uppercase">Executive Dashboard</span>
        </div>
        
        <h1 className="text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
          Workflow <span className="text-blue-600">Command Center</span>
        </h1>
        <p className="text-slate-500 font-medium text-xl max-w-2xl leading-relaxed">
          Welcome, <span className="text-slate-900 font-bold">{userName}</span>. Oversee your entire operation with real-time analytics and management controls.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {gridStats.map((item, i) => (
          <div key={i} className="group bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-slate-50 ${item.color} group-hover:bg-blue-50 transition-colors`}>
                <item.icon size={22} />
              </div>
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{item.label}</span>
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 truncate tracking-tight">{item.val}</p>
              <p className="text-xs font-bold text-slate-400 mt-1">{item.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mb-8 px-2">Operational Controls</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {actions.map((action, idx) => (
          <div
            key={idx}
            className="group relative bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm hover:shadow-[0_40px_80px_-20px_rgba(30,64,175,0.1)] hover:-translate-y-2 transition-all duration-500 cursor-pointer overflow-hidden"
            onClick={() => nav(action.route)}
          >
            <div className={`absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 bg-gradient-to-br from-transparent to-slate-50 rounded-full opacity-50 group-hover:scale-[3] transition-transform duration-700`} />
            <div className="relative flex flex-col h-full">
              <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center ${action.colorClass} border mb-8 group-hover:scale-110 transition-transform duration-500 shadow-sm`}>
                <action.icon size={32} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-4">
                  <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full ${action.colorClass}`}>
                    {action.stat}
                  </span>
                </div>
                <h2 className="text-3xl font-black text-slate-900 group-hover:text-blue-600 transition-colors mb-4 tracking-tight">
                  {action.title}
                </h2>
                <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-sm mb-8">
                  {action.desc}
                </p>
              </div>
              <div className="mt-auto flex items-center gap-3 text-blue-600 font-black text-[11px] uppercase tracking-[0.25em] group-hover:gap-5 transition-all">
                Engage Module <LuArrowRight size={18} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
