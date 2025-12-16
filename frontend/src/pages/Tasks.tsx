import { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface Task {
  id: number;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [remarks, setRemarks] = useState<{ [key: number]: string }>({});
  const userId = localStorage.getItem("userId");

  async function load() {
    const res = await fetch(`http://localhost:4000/tasks/my/${userId}`);
    const data = await res.json();
    setTasks(data);
  }

  // 🟢 STATUS UPDATE ONLY
  async function updateStatus(taskId: number, status: string) {
    await fetch(`http://localhost:4000/tasks/${taskId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        remarks: ""
      })
    });

    toast.success("Status updated");
    load();
  }

  // 🟣 REMARK SUBMIT ONLY
  async function submitRemark(taskId: number) {
    const remarkText = remarks[taskId] || "";

    if (!remarkText.trim()) {
      toast.warning("Remark cannot be empty");
      return;
    }

    await fetch(`http://localhost:4000/tasks/${taskId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: null,
        remarks: remarkText
      })
    });

    toast.success("Remark updated");
    setRemarks((prev) => ({ ...prev, [taskId]: "" }));
    load();
  }

  useEffect(() => {
    load();
  }, []);

  const statusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800";
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      default:
        return "";
    }
  };

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8">My Tasks</h1>

      {tasks.length === 0 && (
        <p className="text-gray-500">No tasks assigned yet.</p>
      )}

      <div className="space-y-6">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-2xl shadow p-6 border"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-3">
              <div>
                <h2 className="text-2xl font-semibold">{t.title}</h2>
                <p className="text-gray-600 mt-1">{t.description}</p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColor(
                  t.status
                )}`}
              >
                {t.status.replace("_", " ")}
              </span>
            </div>

            {/* Remark box */}
            <div className="mt-4">
              <label className="block text-sm font-semibold mb-1">
                Add Remark
              </label>
              <textarea
                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Write your remark here..."
                rows={3}
                value={remarks[t.id] || ""}
                onChange={(e) =>
                  setRemarks({ ...remarks, [t.id]: e.target.value })
                }
              />
              <button
                className="mt-2 px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                onClick={() => submitRemark(t.id)}
              >
                Submit Remark
              </button>
            </div>

            {/* Status buttons */}
            <div className="flex flex-wrap gap-3 mt-6">
              <button
                className="px-4 py-2 rounded-lg bg-yellow-500 text-white hover:bg-yellow-600"
                onClick={() => updateStatus(t.id, "PENDING")}
              >
                Mark Pending
              </button>

              <button
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                onClick={() => updateStatus(t.id, "IN_PROGRESS")}
              >
                In Progress
              </button>

              <button
                className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
                onClick={() => updateStatus(t.id, "COMPLETED")}
              >
                Completed
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
