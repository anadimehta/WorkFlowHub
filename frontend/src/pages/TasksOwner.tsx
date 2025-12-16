import { useEffect, useState } from "react";

export default function TasksOwner() {
  const [tasks, setTasks] = useState([]);

  async function load() {
    const res = await fetch("http://localhost:4000/tasks/all");
    const data = await res.json();
    setTasks(data);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">All Tasks</h1>

      {tasks.map((t: any) => (
        <div key={t.id} className="bg-white p-5 rounded-xl shadow mb-4">
          <h2 className="text-xl font-bold">{t.title}</h2>
          <p className="text-gray-600">{t.description}</p>

          <p className="mt-2">
            <span className="font-semibold">Status:</span> {t.status}
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Assigned to: {t.assignee?.name || "Unknown"}
          </p>

          {t.remarks && (
            <p className="mt-2 text-gray-700">
              <span className="font-semibold">Remarks:</span> {t.remarks}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
