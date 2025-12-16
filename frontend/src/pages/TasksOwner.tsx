import { useEffect, useState } from "react";
import { toast } from "react-toastify";

type StatusFilter = "ALL" | "PENDING" | "IN_PROGRESS" | "COMPLETED";

interface Task {
  id: number;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  approved: boolean;
  assignee?: {
    name: string;
    email: string;
  };
}

interface Remark {
  id: number;
  text: string;
  date: string;
}

export default function TasksOwner() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [remarks, setRemarks] = useState<Remark[]>([]);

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
            <div className="flex justify-between">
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
          <div className="bg-white w-full max-w-xl rounded-xl p-6 relative">
            <button
              className="absolute top-3 right-3 text-gray-500"
              onClick={() => setSelectedTask(null)}
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold mb-2">
              {selectedTask.title}
            </h2>
            <p className="text-gray-600 mb-4">
              {selectedTask.description}
            </p>

            <p className="font-semibold">
              Status: {selectedTask.status}
            </p>

            {selectedTask.assignee && (
              <p className="mt-1">
                Assigned to:{" "}
                <span className="font-semibold">
                  {selectedTask.assignee.name}
                </span>{" "}
                ({selectedTask.assignee.email})
              </p>
            )}

            <hr className="my-4" />

            <h3 className="font-bold mb-2">Remarks</h3>

            {remarks.length === 0 ? (
              <p className="text-gray-500">No remarks yet.</p>
            ) : (
              <ul className="space-y-2 max-h-40 overflow-y-auto">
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
          </div>
        </div>
      )}
    </div>
  );
}
