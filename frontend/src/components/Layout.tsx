import { useState, useEffect } from "react";
import { LuMenu, LuUser, LuLayoutGrid } from "react-icons/lu";
import { Link } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  const role = localStorage.getItem("role") as "OWNER" | "WORKER" | null;
  const [open, setOpen] = useState(false);
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const name = localStorage.getItem("name") || "User";

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("http://localhost:4000/auth/me", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.profilePic) {
          setProfilePic(data.profilePic);
        }
      })
      .catch(err => console.error("Layout fetch error:", err));
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* TOP BAR */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setOpen(true)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
          >
            <LuMenu size={22} />
          </button>
          
          <div className="hidden sm:flex items-center gap-2.5">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <LuLayoutGrid className="text-white" size={18} />
            </div>
            <span className="text-lg font-bold tracking-tight text-gray-900">
              Workflow<span className="text-blue-600">Hub</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-gray-900">{name}</p>
            <p className="text-xs text-gray-500 capitalize">{role?.toLowerCase() || ""}</p>
          </div>
          <Link 
            to="/profile"
            className="w-10 h-10 bg-blue-100 items-center justify-center text-blue-700 font-bold border border-blue-200 rounded-2xl flex hover:bg-blue-200 transition-all cursor-pointer shadow-sm hover:shadow-md overflow-hidden"
          >
            {profilePic ? (
              <img src={profilePic} className="w-full h-full object-cover" alt={name} />
            ) : (
              name.charAt(0).toUpperCase() || <LuUser size={18} />
            )}
          </Link>
        </div>
      </header>

      {/* SIDEBAR PADDING OFFSET */}
      <div className="h-16" />

      {/* SIDEBAR */}
      <Sidebar role={role} open={open} onClose={() => setOpen(false)} />

      {/* MAIN CONTENT */}
      <main className="p-4 sm:p-6">{children}</main>
    </div>
  );
}
