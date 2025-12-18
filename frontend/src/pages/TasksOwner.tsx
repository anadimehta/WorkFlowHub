import { useEffect, useState } from "react";
import { toast } from "react-toastify";

type StatusFilter = "ALL" | "PENDING" | "IN_PROGRESS" | "COMPLETED";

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
  approved: boolean;

  // 👇 CUSTOMER DETAILS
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
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [remarks, setRemarks] = useState<Remark[]>([]);
  const [newRemark, setNewRemark] = useState("");

  async function load() {
    const res = await fetch("http://localhost:4000/tasks/all");
    const data = await res.json();
    setTasks(data);
  }

  async function openTask(task: Task) {
    const res = await fetch(
      `http://localhost:4000/tasks/${task.id}/details`
    );
    const data = await res.json();

    setSelectedTask(data);
    setRemarks(data.remarks || []);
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

    // reload details
    openTask(selectedTask);
  }

  useEffect(() => {
    load();
  }, []);

  const filteredTasks = tasks.filter((t) =>
    filter === "ALL" ? true : t.status === filter
  );

  return (
    <div>
      <h1 className="text-4xl font-bold mb-6">All Tasks</h1>

      {/* FILTER */}
      <div className="mb-6">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as StatusFilter)}
          className="border px-4 py-2 rounded-lg"
        >
          <option value="ALL">All</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      {/* TASK LIST */}
      <div className="space-y-4">
        {filteredTasks.map((t) => (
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
              <span className="text-sm font-semibold">
                {t.status}
              </span>
            </div>

            <p className="text-gray-600">{t.description}</p>
          </div>
        ))}
      </div>

      {/* DETAILS MODAL */}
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

            {/* DESCRIPTION */}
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

            <p className="font-semibold">
              Status: {selectedTask.status}
            </p>

            {selectedTask.assignee && (
              <p className="mt-1">
                Assigned to{" "}
                <span className="font-semibold">
                  {selectedTask.assignee.name}
                </span>{" "}
                ({selectedTask.assignee.email})
              </p>
            )}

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
          </div>
        </div>
      )}
    </div>
  );
}
