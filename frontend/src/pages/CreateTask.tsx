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

export default function CreateTask() {
  const [workers, setWorkers] = useState([]);
  const [task, setTask] = useState({
    title: "",
    description: "",
    assigneeId: ""
  });

  function handleChange(e: any) {
    setTask({ ...task, [e.target.name]: e.target.value });
  }

  async function loadWorkers() {
    const res = await fetch("http://localhost:4000/auth/pending-users");  
    // CRUCIAL: Change this to REAL endpoint listing all APPROVED WORKERS

    const all = await fetch("http://localhost:4000/auth/all-workers");
    const data = await all.json();

    setWorkers(data);
  }

  async function create() {
    const res = await fetch("http://localhost:4000/tasks/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task)
    });

    const data = await res.json();

    if (data.error) alert(data.error);
    else alert("Task Created Successfully!");
  }

  useEffect(() => {
    loadWorkers();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-xl mx-auto bg-white p-6 shadow rounded-xl">
        <h1 className="text-2xl font-bold mb-4">Create Task</h1>

        <input
          name="title"
          placeholder="Task Title"
          className="input mb-3"
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Task Description"
          className="input mb-3"
          onChange={handleChange}
        />

        <select
          name="assigneeId"
          className="input mb-3"
          onChange={handleChange}
        >
          <option>Select Worker</option>
          {workers.map((w: any) => (
            <option key={w.id} value={w.id}>
              {w.name} ({w.email})
            </option>
          ))}
        </select>

        <button className="btn-primary w-full" onClick={create}>
          Create Task
        </button>
      </div>
    </div>
  );
}
