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
  const [loading, setLoading] = useState(false);
  const [approvingId, setApprovingId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/tasks/all");
      const data: Task[] = await res.json();

      // ✅ ONLY completed & not approved
      const pendingApproval = data.filter(
        (t) => t.status === "COMPLETED" && !t.approved
      );

      setTasks(pendingApproval);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  async function approveTask(taskId: number) {
    const confirm = window.confirm("Approve this completed task?");
    if (!confirm) return;

    setApprovingId(taskId);
    try {
      await fetch(`http://localhost:4000/tasks/${taskId}/approve`, {
        method: "POST"
      });

      toast.success("Task approved successfully ✅");
      load();
    } catch {
      toast.error("Failed to approve task");
    } finally {
      setApprovingId(null);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen p-4 sm:p-6 bg-gray-100">
      <h1 className="text-2xl sm:text-4xl font-bold mb-6">
        Approve Tasks
      </h1>

      {loading && (
        <p className="text-gray-500">Loading tasks...</p>
      )}

      {!loading && tasks.length === 0 && (
        <p className="text-gray-500">
          No tasks pending approval 🎉
        </p>
      )}

      <div className="space-y-6">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-2xl shadow p-5 sm:p-6 border"
          >
            <p className="text-xs text-gray-400 mb-1">
              Task ID: #{t.id}
            </p>

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold">
                  {t.title}
                </h2>
                <p className="text-gray-600">
                  {t.description}
                </p>
              </div>

              <span className="px-3 py-1 rounded-full text-sm font-semibold bg-purple-100 text-purple-800 w-fit">
                COMPLETED · Approval Pending
              </span>
            </div>

            <button
              onClick={() => approveTask(t.id)}
              disabled={approvingId === t.id}
              className={`mt-4 px-5 py-2 rounded-lg text-white transition ${
                approvingId === t.id
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {approvingId === t.id
                ? "Approving..."
                : "Approve Task"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
