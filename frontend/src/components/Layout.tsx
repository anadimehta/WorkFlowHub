import { useState } from "react";
import { FiMenu } from "react-icons/fi";
import Sidebar from "./Sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  const role = localStorage.getItem("role") as "OWNER" | "WORKER" | null;
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* TOP BAR */}
      <header className="flex items-center gap-4 bg-slate-900 text-white px-4 py-3 shadow">
        <button onClick={() => setOpen(true)}>
          <FiMenu size={22} />
        </button>
        <h1 className="text-xl font-bold">Task Tracker</h1>
      </header>

      {/* SIDEBAR */}
      <Sidebar role={role} open={open} onClose={() => setOpen(false)} />

      {/* MAIN CONTENT */}
      <main className="p-4 sm:p-6">{children}</main>
    </div>
  );
}
