import { NavLink, useNavigate } from "react-router-dom";
import {
  LuUsers,
  LuClipboardList,
  LuPlus,
  LuLogOut,
  LuX,
  LuLayoutGrid,
  LuHistory,
  LuShieldCheck
} from "react-icons/lu";
import { toast } from "react-toastify";

interface SidebarProps {
  role: "OWNER" | "WORKER" | null;
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ role, open, onClose }: SidebarProps) {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    toast.info("Logged out");
    navigate("/");
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium
     ${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" : "text-slate-400 hover:text-white hover:bg-slate-800"}`;

  return (
    <>
      {/* OVERLAY */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black bg-opacity-40 z-40"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-slate-900 text-white z-50
        transform transition-transform duration-300 ease-out border-r border-slate-800
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <LuLayoutGrid className="text-white" size={20} />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Workflow<span className="text-blue-500">Hub</span>
            </span>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white transition-colors">
            <LuX size={22} />
          </button>
        </div>

        {/* LINKS */}
        <div className="flex flex-col h-[calc(100%-88px)] justify-between p-4">
          <nav className="space-y-1">
            {role === "OWNER" && (
              <>
                <NavLink to="/owner-dashboard" onClick={onClose} className={linkClass}>
                  <LuLayoutGrid size={20} /> Dashboard
                </NavLink>

                <NavLink to="/approvals" onClick={onClose} className={linkClass}>
                  <LuUsers size={20} /> Identity Approvals
                </NavLink>

                <NavLink
                  to="/approve-tasks"
                  onClick={onClose}
                  className={linkClass}
                >
                  <LuShieldCheck size={20} /> Task Verifications
                </NavLink>

                <NavLink to="/tasks" onClick={onClose} className={linkClass}>
                  <LuClipboardList size={20} /> Command Center
                </NavLink>

                <NavLink
                  to="/create-task"
                  onClick={onClose}
                  className={linkClass}
                >
                  <LuPlus size={20} /> Create Job
                </NavLink>
              </>
            )}

            {role === "WORKER" && (
              <>
                <NavLink to="/my-tasks" end onClick={onClose} className={linkClass}>
                  <LuClipboardList size={20} /> Active Tasks
                </NavLink>

                <NavLink to="/my-tasks/history" onClick={onClose} className={linkClass}>
                  <LuHistory size={20} /> Service History
                </NavLink>

                <NavLink
                  to="/create-task"
                  onClick={onClose}
                  className={linkClass}
                >
                  <LuPlus size={20} /> Create Task
                </NavLink>
              </>
            )}
          </nav>

          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800 hover:bg-red-600/20 hover:text-red-500 text-slate-400 transition-all font-medium mb-4"
          >
            <LuLogOut size={20} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
