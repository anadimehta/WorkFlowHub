import { useEffect, useState } from "react";
import { toast } from "react-toastify";

type StatusFilter = "ALL" | "PENDING" | "IN_PROGRESS" | "COMPLETED";

interface Remark {
  id: number;
  text: string;
  date: string;
  user: {
    name: string;
    role: "OWNER" | "WORKER";
  };
}

interface Task {
  id: number;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  approved: boolean;

  customerName: string;
  customerMobile: string;
  articleReceived: string;

  assignee?: {
    name: string;
    email: string;
  };

  remarks?: Remark[];
}

export default function TasksOwner() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [remarks, setRemarks] = useState<Remark[]>([]);
  const [newRemark, setNewRemark] = useState("");

  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const token = localStorage.getItem("token");

  /* ================= LOAD TASKS ================= */
  async function load() {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/tasks/all", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setTasks(data);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  /* ================= OPEN TASK ================= */
  async function openTask(task: Task) {
    try {
      const res = await fetch(
        `http://localhost:4000/tasks/${task.id}/details`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      const data = await res.json();

      setSelectedTask(data);
      setRemarks(data.remarks || []);
      setNewRemark("");
    } catch {
      toast.error("Failed to load task details");
    }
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
      openTask(selectedTask); // refresh modal
    } catch {
      toast.error("Failed to add remark");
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
      t.articleReceived.toLowerCase().includes(q) ||
      (t.assignee?.name.toLowerCase().includes(q) ?? false) ||
      (t.assignee?.email.toLowerCase().includes(q) ?? false);

    return matchesFilter && matchesSearch;
  });

  const statusBadge = (status: Task["status"]) => {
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-2xl sm:text-4xl font-bold">
          All Tasks
        </h1>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="border px-4 py-2 rounded-lg w-full sm:w-64"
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

      {loading && <p className="text-gray-500">Loading tasks...</p>}

      {!loading && filteredTasks.length === 0 && (
        <p className="text-gray-500">No matching tasks found.</p>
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
              <h2 className="text-lg font-semibold">{t.title}</h2>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${statusBadge(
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

            <div className="text-sm text-gray-700 space-y-1 mb-4">
              <p><b>Customer:</b> {selectedTask.customerName}</p>
              <p><b>Mobile:</b> {selectedTask.customerMobile}</p>
              <p><b>Article:</b> {selectedTask.articleReceived}</p>
            </div>

            <hr className="my-4" />

            {/* REMARKS */}
            <h3 className="font-bold mb-2">Remarks</h3>

            {remarks.length === 0 ? (
              <p className="text-gray-500 mb-3">No remarks yet.</p>
            ) : (
              <ul className="space-y-3 max-h-40 overflow-y-auto mb-3">
                {remarks.map((r) => (
                  <li
                    key={r.id}
                    className="border p-3 rounded-lg text-sm"
                  >
                    <p className="font-medium">{r.text}</p>

                    <div className="flex justify-between text-xs mt-1">
                      <span
                        className={`font-semibold ${
                          r.user.role === "OWNER"
                            ? "text-indigo-600"
                            : "text-green-600"
                        }`}
                      >
                        {r.user.name} ({r.user.role})
                      </span>
                      <span className="text-gray-400">
                        {new Date(r.date).toLocaleString()}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* ADD REMARK */}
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
              className={`mt-2 px-4 py-2 rounded-lg text-white ${
                updating
                  ? "bg-gray-400"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              {updating ? "Submitting..." : "Submit Remark"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
