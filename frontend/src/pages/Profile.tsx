import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { 
  LuUser, 
  LuMail, 
  LuPhone, 
  LuShield, 
  LuCamera, 
  LuCheck,
  LuLayoutGrid,
  LuArrowLeft,
  LuX
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";

interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  profilePic?: string;
}

export default function Profile() {
  const nav = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    // PRE-FILL with basic data from localStorage to avoid empty screen
    const name = localStorage.getItem("name") || "";
    const role = localStorage.getItem("role") || "";
    const id = Number(localStorage.getItem("userId")) || 0;
    if (name || role) return { name, role, email: "", phone: "", id } as UserProfile;
    return null;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    async function loadProfile() {
      try {
        if (!token) {
          setError("No authentication token found. Please sign out and sign in again.");
          setLoading(false);
          return;
        }
        
        const res = await fetch("http://localhost:4000/auth/me", {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!res.ok) {
           console.error("Profile API Error:", res.status, res.statusText);
           if (res.status === 401) throw new Error("401: Unauthorized (Verify Session)");
           if (res.status === 404) throw new Error("404: Endpoint Not Found");
           throw new Error(`Server Response Error: Status ${res.status}`);
        }
        
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setProfile(data);
        setError("");
      } catch (err: any) {
        console.error("Profile Fetch Error Detailed:", err);
        setError(err.message || "Network Error: Port 4000 unreachable");
        toast.error(err.message || "Sync failure");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [token]);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert to base64 for simplicity in this demo (usually you'd upload to S3/Cloudinary)
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setUploading(true);
      try {
        const res = await fetch("http://localhost:4000/auth/profile-pic", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ profilePic: base64String })
        });
        const data = await res.json();
        if (data.success) {
          setProfile((prev) => prev ? { ...prev, profilePic: base64String } : null);
          toast.success("Profile photo updated");
        } else {
          toast.error("Failed to update photo");
        }
      } catch {
        toast.error("Network error");
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  if (loading && !profile) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <button 
        onClick={() => nav(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-slate-900 font-bold text-[11px] uppercase tracking-widest mb-8 transition-colors group"
      >
        <LuArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back
      </button>

      <div className="bg-white rounded-[3rem] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.08)] border border-slate-100 overflow-hidden">
        {/* Header/Cover */}
        <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700 relative">
          <div className="absolute -bottom-16 left-10 p-1 bg-white rounded-[2.5rem] shadow-xl">
             <div className="relative group w-32 h-32 rounded-[2.25rem] overflow-hidden bg-slate-100 flex items-center justify-center border-4 border-white">
                {profile?.profilePic ? (
                  <img src={profile.profilePic} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <LuUser size={48} className="text-slate-300" />
                )}
                
                <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-white text-[10px] font-black uppercase tracking-widest">
                   <LuCamera size={24} className="mb-1" />
                   {uploading ? "Updating..." : "Change Photo"}
                   <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} disabled={uploading} />
                </label>
             </div>
          </div>
        </div>

        <div className="pt-20 pb-10 px-10">
          {error && (
            <div className="bg-red-50 border border-red-100 p-6 rounded-2xl mb-8 flex items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
               <div className="bg-red-600 text-white p-2 rounded-xl">
                 <LuX size={20} />
               </div>
               <div className="flex-1">
                 <p className="text-red-900 font-bold text-sm tracking-tight">Sync Failure</p>
                 <p className="text-red-600 text-[10px] font-black uppercase tracking-widest mt-0.5">{error}</p>
               </div>
               <button 
                onClick={() => window.location.reload()}
                className="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-50 transition-colors shadow-sm"
               >
                 Retry Auth
               </button>
            </div>
          )}

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">{profile?.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-black px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md border border-blue-100 uppercase tracking-widest">
                  {profile?.role} Personnel
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active System ID: #{profile?.id}</span>
              </div>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
               <LuShield className="text-blue-500" size={20} />
               <p className="text-[10px] font-black text-slate-400 leading-tight uppercase tracking-widest">
                 Account Status<br /><span className="text-emerald-600">Verified & Secure</span>
               </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Locked Details */}
            <div className="space-y-6">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] px-1">Identity Profile</h3>
               
               <div className="space-y-4">
                 <div className="relative">
                   <LuUser className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                   <div className="w-full bg-slate-50 border border-slate-100 pl-14 pr-6 py-4 rounded-2xl text-slate-400 font-bold text-sm flex items-center select-none cursor-not-allowed">
                     {profile?.name}
                   </div>
                   <span className="absolute top-0 right-4 -translate-y-1/2 bg-white px-2 text-[9px] font-black text-slate-300 uppercase tracking-widest">Read Only</span>
                 </div>

                 <div className="relative">
                   <LuMail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                   <div className="w-full bg-slate-50 border border-slate-100 pl-14 pr-6 py-4 rounded-2xl text-slate-400 font-bold text-sm flex items-center select-none cursor-not-allowed">
                     {profile?.email}
                   </div>
                 </div>

                 <div className="relative">
                   <LuPhone className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                   <div className="w-full bg-slate-50 border border-slate-100 pl-14 pr-6 py-4 rounded-2xl text-slate-400 font-bold text-sm flex items-center select-none cursor-not-allowed">
                     {profile?.phone}
                   </div>
                 </div>
               </div>
            </div>

            {/* Platform Stats / Info */}
            <div className="space-y-6">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] px-1">Access Privileges</h3>
               <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden group">
                  <LuLayoutGrid className="absolute -right-8 -bottom-8 opacity-10 group-hover:rotate-12 transition-transform duration-700" size={160} />
                  <div className="relative z-10">
                    <p className="text-[10px] font-black tracking-widest uppercase opacity-40 mb-2">Primary Module</p>
                    <h4 className="text-xl font-black mb-6">{profile?.role === 'OWNER' ? 'Executive Command' : 'Service Workflow'}</h4>
                    <ul className="space-y-3">
                       {['Cloud Sync Active', 'Audit Logging Enabled', 'Terminal Encrypted'].map((item, i) => (
                         <li key={i} className="flex items-center gap-2 text-[11px] font-bold tracking-tight">
                           <LuCheck className="text-emerald-400" size={14} /> {item}
                         </li>
                       ))}
                    </ul>
                  </div>
               </div>
            </div>
          </div>

          <div className="mt-12 pt-10 border-t border-slate-100 flex items-center justify-between">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Contact Admin to modify identity records</p>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Secure</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
