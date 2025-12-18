import { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface Remark {
  id: number;
  text: string;
  date: string;
}

interface Task {
  id: number;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";

  customerName: string;
  customerMobile: string;
  articleReceived: string;

  remarks: Remark[];
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [remarks, setRemarks] = useState<Remark[]>([]);
  const [newRemark, setNewRemark] = useState("");
  const userId = localStorage.getItem("userId");

  async function load() {
    const res = await fetch(`http://localhost:4000/tasks/my/${userId}`);
    const data = await res.json();

    // completed tasks at end
    const sorted = [...data].sort((a, b) => {
      if (a.status === "COMPLETED" && b.status !== "COMPLETED") return 1;
      if (a.status !== "COMPLETED" && b.status === "COMPLETED") return -1;
      return 0;
    });

    setTasks(sorted);
  }

  async function openTask(task: Task) {
    setSelectedTask(task);
    setRemarks(task.remarks || []);
  }

  async function addRemark() {
    if (!selectedTask || !newRemark.trim()) {
      toast.warning("Remark cannot be empty");
      return;
    }

    await fetch(
      `http://localhost:4000/tasks/${selectedTask.id}/status`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: null,
          remarks: newRemark
        })
      }
    );

    toast.success("Remark added");
    setNewRemark("");
    load();
    setSelectedTask(null);
  }

  async function updateStatus(status: Task["status"]) {
    if (!selectedTask) return;

    if (status === "COMPLETED") {
      const confirm = window.confirm(
        "Are you sure you want to mark this task as COMPLETED?"
      );
      if (!confirm) return;
    }

    await fetch(
      `http://localhost:4000/tasks/${selectedTask.id}/status`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          remarks: ""
        })
      }
    );

    toast.success("Status updated");
    load();
    setSelectedTask(null);
  }

  useEffect(() => {
    load();
  }, []);

  const statusColor = (status: Task["status"]) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800";
      case "COMPLETED":
        return "bg-green-100 text-green-800";
    }
  };

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8">My Tasks</h1>

      {tasks.length === 0 && (
        <p className="text-gray-500">No tasks assigned yet.</p>
      )}

      {/* TASK LIST */}
      <div className="space-y-4">
        {tasks.map((t) => (
          <div
            key={t.id}
            onClick={() => openTask(t)}
            className="bg-white p-5 rounded-xl shadow cursor-pointer hover:shadow-lg transition"
          >
            <p className="text-xs text-gray-400">
              Task ID: #{t.id}
            </p>

            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">{t.title}</h2>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColor(
                  t.status
                )}`}
              >
                {t.status}
              </span>
            </div>

            <p className="text-gray-600">{t.description}</p>
          </div>
        ))}
      </div>

      {/* DETAILS MODAL (WORKER) */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white w-full max-w-xl rounded-xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              className="absolute top-3 right-3 text-gray-500"
              onClick={() => setSelectedTask(null)}
            >
              ✕
            </button>

            <p className="text-xs text-gray-400 mb-1">
              Task ID: #{selectedTask.id}
            </p>

            <h2 className="text-2xl font-bold mb-2">
              {selectedTask.title}
            </h2>

            <p className="text-gray-600 mb-3">
              {selectedTask.description}
            </p>

            {/* CUSTOMER DETAILS */}
            <div className="text-sm text-gray-700 space-y-1 mb-4">
              <p>
                <span className="font-semibold">Customer Name:</span>{" "}
                {selectedTask.customerName}
              </p>
              <p>
                <span className="font-semibold">Customer Mobile:</span>{" "}
                {selectedTask.customerMobile}
              </p>
              <p>
                <span className="font-semibold">Article Received:</span>{" "}
                {selectedTask.articleReceived}
              </p>
            </div>

            <p className="font-semibold mb-3">
              Status: {selectedTask.status}
            </p>

            <hr className="my-4" />

            {/* REMARKS */}
            <h3 className="font-bold mb-2">Remarks</h3>

            {remarks.length === 0 ? (
              <p className="text-gray-500 mb-3">
                No remarks yet.
              </p>
            ) : (
              <ul className="space-y-2 max-h-40 overflow-y-auto mb-3">
                {remarks.map((r) => (
                  <li
                    key={r.id}
                    className="border p-2 rounded text-sm"
                  >
                    <p>{r.text}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(r.date).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            {/* ADD REMARK */}
            <div className="mt-2">
              <label className="block text-sm font-semibold mb-1">
                Add Remark
              </label>
              <textarea
                rows={3}
                value={newRemark}
                onChange={(e) => setNewRemark(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="Write remark for this task..."
              />
              <button
                onClick={addRemark}
                className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Submit Remark
              </button>
            </div>

            {/* STATUS UPDATE */}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => updateStatus("PENDING")}
                className="px-4 py-2 bg-yellow-500 text-white rounded"
              >
                Pending
              </button>
              <button
                onClick={() => updateStatus("IN_PROGRESS")}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                In Progress
              </button>
              <button
                onClick={() => updateStatus("COMPLETED")}
                className="px-4 py-2 bg-green-600 text-white rounded"
              >
                Completed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
