import { NavLink, useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiClipboard,
  FiPlusSquare,
  FiList,
  FiCheckSquare,
  FiLogOut,
  FiX
} from "react-icons/fi";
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
    `flex items-center gap-3 px-4 py-3 rounded-lg transition
     ${isActive ? "bg-indigo-600 text-white" : "hover:bg-slate-800"}`;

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
        className={`fixed top-0 left-0 h-full w-64 bg-slate-900 text-white z-50
        transform transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
          <h2 className="text-xl font-bold">Task Tracker</h2>
          <button onClick={onClose}>
            <FiX size={22} />
          </button>
        </div>

        {/* LINKS */}
        <nav className="p-4 space-y-2">
          {role === "OWNER" && (
            <>
              <NavLink to="/approvals" onClick={onClose} className={linkClass}>
                <FiUsers /> Pending Users
              </NavLink>

              <NavLink
                to="/approve-tasks"
                onClick={onClose}
                className={linkClass}
              >
                <FiCheckSquare /> Approve Tasks
              </NavLink>

              <NavLink to="/tasks" onClick={onClose} className={linkClass}>
                <FiClipboard /> All Tasks
              </NavLink>

              <NavLink
                to="/create-task"
                onClick={onClose}
                className={linkClass}
              >
                <FiPlusSquare /> Create Task
              </NavLink>
            </>
          )}

          {role === "WORKER" && (
            <>
              <NavLink to="/my-tasks" onClick={onClose} className={linkClass}>
                <FiList /> My Tasks
              </NavLink>

              <NavLink
                to="/create-task"
                onClick={onClose}
                className={linkClass}
              >
                <FiPlusSquare /> Create Task
              </NavLink>
            </>
          )}

          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-red-600 hover:bg-red-700 w-full mt-4"
          >
            <FiLogOut /> Logout
          </button>
        </nav>
      </aside>
    </>
  );
}
