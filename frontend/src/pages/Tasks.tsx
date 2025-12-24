import { useEffect, useState } from "react";
import { toast } from "react-toastify";

type StatusFilter = "ALL" | "PENDING" | "IN_PROGRESS" | "COMPLETED";

interface Remark {
  id: number;
  text: string;
  date: string;
  user?: {
    name: string;
    role: "OWNER" | "WORKER";
  };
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
  const [newRemark, setNewRemark] = useState("");

  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  /* ================= LOAD TASKS ================= */
  async function load() {
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:4000/tasks/my/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await res.json();

      const sorted = [...data].sort((a, b) => {
        if (a.status === "COMPLETED" && b.status !== "COMPLETED") return 1;
        if (a.status !== "COMPLETED" && b.status === "COMPLETED") return -1;
        return 0;
      });

      setTasks(sorted);
      return sorted;
    } catch {
      toast.error("Failed to load tasks");
      return [];
    } finally {
      setLoading(false);
    }
  }

  function openTask(task: Task) {
    setSelectedTask(task);
    setNewRemark("");
  }

  /* ================= ADD REMARK ================= */
  async function addRemark() {
    if (!selectedTask || !newRemark.trim() || updating) {
      toast.warning("Remark cannot be empty");
      return;
    }

    setUpdating(true);

    try {
      await fetch(
        `http://localhost:4000/tasks/${selectedTask.id}/status`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: null,
            remarks: newRemark
          })
        }
      );

      toast.success("Remark added");
      setNewRemark("");

      const updated = await load();
      const refreshed = updated.find(
        (t) => t.id === selectedTask.id
      );
      if (refreshed) setSelectedTask(refreshed);
    } catch {
      toast.error("Failed to add remark");
    } finally {
      setUpdating(false);
    }
  }

  /* ================= UPDATE STATUS ================= */
  async function updateStatus(status: Task["status"]) {
    if (!selectedTask || updating) return;

    if (status === "COMPLETED") {
      const ok = window.confirm(
        "Mark this task as COMPLETED?"
      );
      if (!ok) return;
    }

    setUpdating(true);

    try {
      await fetch(
        `http://localhost:4000/tasks/${selectedTask.id}/status`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status,
            remarks: ""
          })
        }
      );

      toast.success("Status updated");

      const updated = await load();
      const refreshed = updated.find(
        (t) => t.id === selectedTask.id
      );
      if (refreshed) setSelectedTask(refreshed);
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdating(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  /* ================= FILTER + SEARCH ================= */
  const filteredTasks = tasks.filter((t) => {
    const matchesFilter =
      filter === "ALL" ? true : t.status === filter;

    const q = search.toLowerCase();

    const matchesSearch =
      t.id.toString().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q) ||
      t.customerMobile.includes(q) ||
      t.articleReceived.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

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
    <div className="p-4 sm:p-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row gap-3 sm:justify-between mb-6">
        <h1 className="text-2xl sm:text-4xl font-bold">
          My Tasks
        </h1>

        <div className="flex gap-3 flex-col sm:flex-row">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="border px-4 py-2 rounded-lg"
          />

          <select
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as StatusFilter)
            }
            className="border px-4 py-2 rounded-lg"
          >
            <option value="ALL">All</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {loading && <p className="text-gray-500">Loading...</p>}

      {!loading && filteredTasks.length === 0 && (
        <p className="text-gray-500">No tasks found.</p>
      )}

      {/* TASK LIST */}
      <div className="space-y-4">
        {filteredTasks.map((t) => (
          <div
            key={t.id}
            onClick={() => openTask(t)}
            className="bg-white p-5 rounded-xl shadow cursor-pointer hover:shadow-lg"
          >
            <p className="text-xs text-gray-400">
              Task ID: #{t.id}
            </p>

            <div className="flex justify-between items-center">
              <h2 className="font-semibold">{t.title}</h2>
              <span
                className={`px-3 py-1 rounded-full text-sm ${statusColor(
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

      {/* DETAILS MODAL */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center px-3">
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

            <div className="text-sm mb-4">
              <p><b>Customer:</b> {selectedTask.customerName}</p>
              <p><b>Mobile:</b> {selectedTask.customerMobile}</p>
              <p><b>Article:</b> {selectedTask.articleReceived}</p>
            </div>

            <hr className="my-4" />

            <h3 className="font-bold mb-2">Remarks</h3>

            {selectedTask.remarks.length === 0 ? (
              <p className="text-gray-500">No remarks yet.</p>
            ) : (
              <ul className="space-y-2 mb-3">
                {selectedTask.remarks.map((r) => (
                  <li
                    key={r.id}
                    className="border p-2 rounded text-sm"
                  >
                    <div className="flex justify-between">
                      <span className="font-semibold">
                        {r.user
                          ? `${r.user.name} (${r.user.role})`
                          : "System"}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(r.date).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1">{r.text}</p>
                  </li>
                ))}
              </ul>
            )}

            <textarea
              rows={3}
              value={newRemark}
              onChange={(e) => setNewRemark(e.target.value)}
              className="w-full border rounded-lg p-3"
              placeholder="Write remark..."
            />

            <button
              onClick={addRemark}
              disabled={updating}
              className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded-lg"
            >
              {updating ? "Submitting..." : "Submit Remark"}
            </button>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => updateStatus("PENDING")}
                className="bg-yellow-500 text-white px-4 py-2 rounded"
              >
                Pending
              </button>
              <button
                onClick={() => updateStatus("IN_PROGRESS")}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                In Progress
              </button>
              <button
                onClick={() => updateStatus("COMPLETED")}
                className="bg-green-600 text-white px-4 py-2 rounded"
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
