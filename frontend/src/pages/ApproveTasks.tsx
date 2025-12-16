import { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface Task {
  id: number;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  approved: boolean;
}

export default function ApproveTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  async function load() {
    const res = await fetch("http://localhost:4000/tasks/all");
    const data: Task[] = await res.json();

    // ✅ ONLY completed & not approved
    const pendingApproval = data.filter(
      (t) => t.status === "COMPLETED" && !t.approved
    );

    setTasks(pendingApproval);
  }

  async function approveTask(taskId: number) {
    const confirm = window.confirm("Approve this completed task?");
    if (!confirm) return;

    await fetch(`http://localhost:4000/tasks/${taskId}/approve`, {
      method: "POST"
    });

    toast.success("Task approved");
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8">Approve Tasks</h1>

      {tasks.length === 0 && (
        <p className="text-gray-500">
          No tasks pending approval 🎉
        </p>
      )}

      <div className="space-y-6">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-2xl shadow p-6 border"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h2 className="text-2xl font-semibold">{t.title}</h2>
                <p className="text-gray-600">{t.description}</p>
              </div>

              <span className="px-3 py-1 rounded-full text-sm font-semibold bg-purple-100 text-purple-800">
                COMPLETED (Approval Pending)
              </span>
            </div>

            <button
              onClick={() => approveTask(t.id)}
              className="mt-4 px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Approve Task
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
