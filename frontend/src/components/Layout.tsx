// import { Link } from "react-router-dom";

// export default function Layout({ children }: { children: React.ReactNode }) {
//   return (
//     <div className="min-h-screen flex">

//       {/* SIDEBAR */}
//       <div className="w-64 bg-gray-900 text-white p-6 space-y-6">
//         <h2 className="text-2xl font-bold mb-6">Task Tracker</h2>

//         <nav className="space-y-4">
//           <Link
//             to="/dashboard"
//             className="block px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700"
//           >
//             Dashboard
//           </Link>

//           <Link
//             to="/tasks"
//             className="block px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700"
//           >
//             Tasks
//           </Link>

//           <Link
//             to="/create-task"
//             className="block px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700"
//           >
//             Create Task
//           </Link>

//           <button
//             onClick={() => {
//               localStorage.removeItem("token");
//               window.location.href = "/";
//             }}
//             className="block w-full text-left px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700"
//           >
//             Logout
//           </button>
//         </nav>
//       </div>

//       {/* MAIN CONTENT */}
//       <div className="flex-1 bg-gray-100 p-8">
//         {children}
//       </div>
//     </div>
//   );
// }

import Sidebar from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const role = localStorage.getItem("role") as "OWNER" | "WORKER" | null;

  return (
    <div className="flex min-h-screen">
      <Sidebar role={role} />
      <main className="flex-1 bg-gray-100 p-6">
        {children}
      </main>
    </div>
  );
}
