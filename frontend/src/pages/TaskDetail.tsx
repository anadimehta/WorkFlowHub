import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import { fetchTaskById, updateTaskStatus, addRemark } from "../utils/api";

export default function TaskDetail() {
  const { id } = useParams();
  const [task, setTask] = useState<any>(null);
  const [remarkText, setRemarkText] = useState("");

  useEffect(() => {
    if (id) {
      fetchTaskById(Number(id)).then((data) => setTask(data));
    }
  }, [id]);

  if (!task) return <Layout>Loading...</Layout>;

  function getStatusColor(status: string) {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-200 text-gray-700";
    }
  }

  async function changeStatus(status: string) {
    const updated = await updateTaskStatus(task.id, status);
    setTask(updated);
    toast.success(`Status updated to ${status.replace("_", " ")}`);
  }

  async function handleAddRemark() {
    if (!remarkText.trim()) return;

    const newRemark = await addRemark(task.id, remarkText);

    setTask({
      ...task,
      remarks: [...task.remarks, newRemark],
    });

    setRemarkText("");
    toast.success("Remark added!");

  }

  return (
    <Layout>
      {/* TITLE + STATUS */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">{task.title}</h1>

        <span
          className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
            task.status
          )}`}
        >
          {task.status.replace("_", " ")}
        </span>
      </div>

      {/* DESCRIPTION */}
      <div className="bg-white shadow p-6 rounded-xl mb-8">
        <h2 className="text-xl font-semibold mb-2">Description</h2>
        <p className="text-gray-700">{task.description}</p>
      </div>

      {/* STATUS UPDATE */}
      <div className="bg-white shadow p-6 rounded-xl mb-8">
        <h2 className="text-xl font-semibold mb-4">Update Status</h2>

        <div className="flex gap-4">
          <button
            onClick={() => changeStatus("PENDING")}
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
          >
            Mark Pending
          </button>

          <button
            onClick={() => changeStatus("IN_PROGRESS")}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Mark In Progress
          </button>

          <button
            onClick={() => changeStatus("COMPLETED")}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Mark Completed
          </button>
        </div>
      </div>

      {/* ADD REMARK */}
      <div className="bg-white shadow p-6 rounded-xl mb-8">
        <h2 className="text-xl font-semibold mb-2">Add Remark</h2>

        <textarea
          value={remarkText}
          onChange={(e) => setRemarkText(e.target.value)}
          placeholder="Write a remark..."
          className="w-full border rounded-lg p-3 h-28 focus:ring focus:ring-blue-300"
        />

        <button
          onClick={handleAddRemark}
          className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Add Remark
        </button>
      </div>

      {/* REMARKS TIMELINE */}
      <div className="bg-white shadow p-6 rounded-xl">
        <h2 className="text-xl font-semibold mb-4">Remarks Timeline</h2>

        {task.remarks?.length > 0 ? (
          <div className="space-y-6 border-l-4 border-blue-500 pl-6">
            {task.remarks.map((r: any, i: number) => (
              <div key={i} className="relative">
                <div className="absolute -left-3 top-1 w-4 h-4 bg-blue-500 rounded-full"></div>
                <p className="text-gray-800">{r.text}</p>
                <p className="text-gray-500 text-sm">
                  {new Date(r.date).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No remarks added yet.</p>
        )}
      </div>
    </Layout>
  );
}
