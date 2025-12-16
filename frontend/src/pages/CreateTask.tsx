// import { useState } from "react";
// import toast from "react-hot-toast";
// import Layout from "../components/Layout";
// import { createTask } from "../utils/api";
// import { useNavigate } from "react-router-dom";

// export default function CreateTask() {
//   const nav = useNavigate();

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [loading, setLoading] = useState(false);

//   async function handleSubmit(e: any) {
//     e.preventDefault();
//     setLoading(true);

//     if (!title.trim() || !description.trim()) {
//       alert("All fields are required!");
//       setLoading(false);
//       return;
//     }

//     await createTask(title, description);
//     setLoading(false);
//     toast.success("Task created successfully!");
//     nav("/tasks"); // redirect after creation
//   }

//   return (
//     <Layout>
//       <h1 className="text-3xl font-bold mb-6">Create New Task</h1>

//       <div className="bg-white shadow p-6 rounded-xl max-w-xl">
//         <form onSubmit={handleSubmit} className="space-y-5">

//           {/* Title */}
//           <div>
//             <label className="block text-gray-700 font-medium mb-1">Title</label>
//             <input
//               type="text"
//               className="w-full border p-3 rounded-lg focus:ring focus:ring-blue-300"
//               placeholder="Enter task title"
//               value={title}
//               onChange={(e) => setTitle(e.target.value)}
//             />
//           </div>

//           {/* Description */}
//           <div>
//             <label className="block text-gray-700 font-medium mb-1">Description</label>
//             <textarea
//               className="w-full border p-3 rounded-lg h-32 focus:ring focus:ring-blue-300"
//               placeholder="Enter task description"
//               value={description}
//               onChange={(e) => setDescription(e.target.value)}
//             ></textarea>
//           </div>

//           {/* Submit Button */}
//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
//           >
//             {loading ? "Creating..." : "Create Task"}
//           </button>
//         </form>
//       </div>
//     </Layout>
//   );
// }
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface Worker {
  id: string;
  name: string;
  email: string;
}

export default function CreateTask() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [task, setTask] = useState({
    title: "",
    description: "",
    assigneeId: ""
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setTask({ ...task, [e.target.name]: e.target.value });
  }

  async function loadWorkers() {
    try {
      const res = await fetch("http://localhost:4000/auth/all-workers");
      const data = await res.json();
      setWorkers(data);
    } catch (err) {
      toast.error("Failed to load workers");
    }
  }

  async function create() {
    if (!task.title || !task.description || !task.assigneeId) {
      toast.warning("Please fill all fields");
      return;
    }

    const res = await fetch("http://localhost:4000/tasks/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task)
    });

    const data = await res.json();

    if (data.error) {
      toast.error(data.error);
    } else {
      toast.success("Task created successfully 🎉");
      setTask({ title: "", description: "", assigneeId: "" });
    }
  }

  useEffect(() => {
    loadWorkers();
  }, []);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow p-8">
        <h1 className="text-3xl font-bold mb-2">Create New Task</h1>
        <p className="text-gray-500 mb-6">
          Assign a task to a worker with clear details
        </p>

        {/* Task Title */}
        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1">
            Task Title
          </label>
          <input
            name="title"
            value={task.title}
            onChange={handleChange}
            placeholder="Enter task title"
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Description */}
        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={task.description}
            onChange={handleChange}
            placeholder="Describe the task clearly"
            rows={4}
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Assign Worker */}
        <div className="mb-8">
          <label className="block text-sm font-semibold mb-1">
            Assign To
          </label>
          <select
            name="assigneeId"
            value={task.assigneeId}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select a worker</option>
            {workers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.email})
              </option>
            ))}
          </select>
        </div>

        {/* Action */}
        <button
          onClick={create}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
        >
          Create Task
        </button>
      </div>
    </div>
  );
}
