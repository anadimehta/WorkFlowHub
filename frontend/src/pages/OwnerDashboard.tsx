import { useNavigate } from "react-router-dom";

export default function OwnerDashboard() {
  const nav = useNavigate();

  return (
    <div className="p-4 sm:p-6">
      <h1 className="text-2xl sm:text-4xl font-bold mb-6">
        Owner Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Pending Users */}
        <div
          className="bg-white p-5 sm:p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition active:scale-[0.98]"
          onClick={() => nav("/approvals")}
        >
          <h2 className="text-lg sm:text-xl font-bold">
            Pending Users
          </h2>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Approve new workers joining the system
          </p>
        </div>

        {/* Approve Tasks */}
        <div
          className="bg-white p-5 sm:p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition active:scale-[0.98]"
          onClick={() => nav("/approve-tasks")}
        >
          <h2 className="text-lg sm:text-xl font-bold">
            Approve Completed Tasks
          </h2>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Approve tasks marked as completed
          </p>
        </div>

        {/* All Tasks */}
        <div
          className="bg-white p-5 sm:p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition active:scale-[0.98]"
          onClick={() => nav("/tasks")}
        >
          <h2 className="text-lg sm:text-xl font-bold">
            All Tasks
          </h2>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            View and manage all tasks
          </p>
        </div>

        {/* Create Task */}
        <div
          className="bg-white p-5 sm:p-6 rounded-xl shadow hover:shadow-lg cursor-pointer transition active:scale-[0.98]"
          onClick={() => nav("/create-task")}
        >
          <h2 className="text-lg sm:text-xl font-bold">
            Create Task
          </h2>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Assign work to an employee
          </p>
        </div>

      </div>
    </div>
  );
}
