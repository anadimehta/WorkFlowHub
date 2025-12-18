import { useNavigate } from "react-router-dom";

export default function OwnerDashboard() {
  const nav = useNavigate();

  return (
      <>
      <h1 className="text-4xl font-bold mb-6">Owner Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition"
          onClick={() => nav("/approvals")}
        >
          <h2 className="text-xl font-bold">Pending Users</h2>
          <p className="text-gray-600 mt-2">
            Approve new workers joining the system
          </p>
        </div>
    <div
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition"
          onClick={() => nav("/approve-tasks")}
        >
          <h2 className="text-xl font-bold">Approve Completed Tasks</h2>
          <p className="text-gray-600 mt-2">
            Approve completed tasks
          </p>
        </div>
        <div
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition"
          onClick={() => nav("/tasks")}
        >
          <h2 className="text-xl font-bold">All Tasks</h2>
          <p className="text-gray-600 mt-2">
            View and manage all active tasks
          </p>
        </div>

        <div
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition"
          onClick={() => nav("/create-task")}
        >
          <h2 className="text-xl font-bold">Create Task</h2>
          <p className="text-gray-600 mt-2">
            Assign work to an employee
          </p>
        </div>

      </div>
    </>
  );
}
