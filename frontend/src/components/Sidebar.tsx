import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiLogOut,
  FiUsers,
  FiClipboard,
  FiPlusSquare,
  FiList,
  FiCheckSquare
} from "react-icons/fi";

interface SidebarProps {
  role: "OWNER" | "WORKER" | null;
}

export default function Sidebar({ role }: SidebarProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    toast.info("Logged out successfully");
    navigate("/");
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition 
     ${isActive ? "bg-indigo-600 text-white" : "hover:bg-slate-700"}`;

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col p-5">
      <h2 className="text-2xl font-bold mb-8 tracking-wide">
        Task Tracker
      </h2>

      {/* OWNER LINKS */}
      {role === "OWNER" && (
  <>
    <NavLink to="/approvals" className={linkClass}>
      <FiUsers /> Pending Users
    </NavLink>

    {/* ✅ NEW TAB */}
    <NavLink to="/approve-tasks" className={linkClass}>
      <FiCheckSquare /> Approve Tasks
    </NavLink>

    <NavLink to="/tasks" className={linkClass}>
      <FiClipboard /> All Tasks
    </NavLink>

    <NavLink to="/create-task" className={linkClass}>
      <FiPlusSquare /> Create Task
    </NavLink>
  </>
)}


      {/* WORKER LINKS */}
      {/* {role === "WORKER" && (
        <NavLink to="/my-tasks" className={linkClass}>
          <FiList /> My Tasks
        </NavLink>
      )} */}
{role === "WORKER" && (
  <>
    <NavLink to="/my-tasks" className={linkClass}>
      <FiList /> My Tasks
    </NavLink>

    <NavLink to="/create-task" className={linkClass}>
      <FiPlusSquare /> Create Task
    </NavLink>
  </>
)}

      <button
        onClick={handleLogout}
        className="mt-auto flex items-center gap-3 px-4 py-3 rounded-lg bg-red-500 hover:bg-red-600 transition"
      >
        <FiLogOut /> Logout
      </button>
    </aside>
  );
}
