import { useEffect, useState } from "react";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [remarks, setRemarks] = useState<{ [key: number]: string }>({});
  const userId = localStorage.getItem("userId");

  async function load() {
    const res = await fetch(`http://localhost:4000/tasks/my/${userId}`);
    const data = await res.json();
    setTasks(data);
  }

  // 🟢 STATUS UPDATE ONLY
  async function updateStatus(taskId: number, status: string) {
    console.log("Sending STATUS:", status);

    await fetch(`http://localhost:4000/tasks/${taskId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        remarks: "" // no remarks for status-only update
      })
    });

    load();
  }

  // 🟣 REMARK SUBMIT ONLY
  async function submitRemark(taskId: number) {
    const remarkText = remarks[taskId] || "";
    console.log("Sending REMARK:", remarkText);

    await fetch(`http://localhost:4000/tasks/${taskId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: null,       // IMPORTANT FIX
        remarks: remarkText // send correct remark
      })
    });

    alert("Remark saved!");
    setRemarks((prev) => ({ ...prev, [taskId]: "" }));
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-4xl font-bold mb-6">My Tasks</h1>

      {tasks.map((t: any) => (
        <div key={t.id} className="bg-white p-5 rounded-xl shadow mb-6">

          <h2 className="text-2xl font-bold">{t.title}</h2>
          <p className="text-gray-600">{t.description}</p>
          <p className="font-semibold mt-2">Status: {t.status}</p>

          <textarea
            className="border w-full p-2 rounded mt-3"
            placeholder="Add remark..."
            value={remarks[t.id] || ""}
            onChange={(e) =>
              setRemarks({ ...remarks, [t.id]: e.target.value })
            }
          />

          {/* SUBMIT REMARK BUTTON */}
          <button
            className="mt-2 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
            onClick={() => submitRemark(t.id)}
          >
            Submit Remark
          </button>

          {/* STATUS BUTTONS */}
          <div className="flex gap-3 mt-4">
            <button
              className="px-4 py-1 bg-yellow-500 text-white rounded"
              onClick={() => updateStatus(t.id, "PENDING")}
            >
              Pending
            </button>

            <button
              className="px-4 py-1 bg-blue-600 text-white rounded"
              onClick={() => updateStatus(t.id, "IN_PROGRESS")}
            >
              In Progress
            </button>

            <button
              className="px-4 py-1 bg-green-600 text-white rounded"
              onClick={() => updateStatus(t.id, "COMPLETED")}
            >
              Complete
            </button>
          </div>

        </div>
      ))}
    </div>
  );
}
