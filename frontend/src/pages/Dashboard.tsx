// import { useEffect, useState } from "react";
// import Layout from "../components/Layout";
// import { fetchTasks } from "../utils/api";

// export default function Dashboard() {
//   const [stats, setStats] = useState({
//     pending: 0,
//     inProgress: 0,
//     completed: 0,
//   });

//   useEffect(() => {
//     fetchTasks().then((tasks) => {
//       const pending = tasks.filter((t: any) => t.status === "PENDING").length;
//       const inProgress = tasks.filter((t: any) => t.status === "IN_PROGRESS").length;
//       const completed = tasks.filter((t: any) => t.status === "COMPLETED").length;

//       setStats({ pending, inProgress, completed });
//     });
//   }, []);

//   return (
//     <Layout>
//       <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

//       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

//         <div className="bg-white shadow p-6 rounded-xl">
//           <h2 className="text-xl font-semibold">Pending</h2>
//           <p className="text-4xl font-bold mt-2">{stats.pending}</p>
//         </div>

//         <div className="bg-white shadow p-6 rounded-xl">
//           <h2 className="text-xl font-semibold">In Progress</h2>
//           <p className="text-4xl font-bold mt-2">{stats.inProgress}</p>
//         </div>

//         <div className="bg-white shadow p-6 rounded-xl">
//           <h2 className="text-xl font-semibold">Completed</h2>
//           <p className="text-4xl font-bold mt-2">{stats.completed}</p>
//         </div>

//       </div>
//     </Layout>
//   );
// }

export default function Dashboard() {
  const name = localStorage.getItem("name") || "Worker";

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <h1 className="text-3xl font-bold mb-4">Welcome, {name} 👋</h1>

      <p className="text-gray-700 mb-6">
        Here are your assigned tasks. Let’s get things done!
      </p>

      <div className="bg-white p-6 rounded-xl shadow">
        <p className="text-gray-500">Tasks will appear here...</p>
      </div>
    </div>
  );
}
