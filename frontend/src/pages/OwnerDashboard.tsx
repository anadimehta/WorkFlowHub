import { useNavigate } from "react-router-dom";

export default function OwnerDashboard() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <h1 className="text-4xl font-bold mb-6">Owner Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* card 1 → Pending Approvals */}
        <div
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition"
          onClick={() => nav("/approvals")}
        >
          <h2 className="text-xl font-bold">Pending Approvals</h2>
          <p className="text-gray-600 mt-2">Approve new workers joining the system</p>
        </div>

        {/* card 2 → View All Tasks */}
        <div
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition"
          onClick={() => nav("/tasks")}
        >
          <h2 className="text-xl font-bold">All Tasks</h2>
          <p className="text-gray-600 mt-2">View and manage all active tasks</p>
        </div>

        {/* card 3 → Create Task */}
        <div
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition"
          onClick={() => nav("/create-task")}
        >
          <h2 className="text-xl font-bold">Create Task</h2>
          <p className="text-gray-600 mt-2">Assign work to an employee</p>
        </div>

      </div>
    </div>
  );
}
