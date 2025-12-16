import { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface Worker {
  id: string;
  name: string;
  email: string;
}

interface TaskState {
  title: string;
  description: string;
  assigneeId: string;
  customerName: string;
  customerMobile: string;
  articleReceived: string; // ✅ STRING (free text)
}

export default function CreateTask() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [createdTaskId, setCreatedTaskId] = useState<number | null>(null);

  const [task, setTask] = useState<TaskState>({
    title: "",
    description: "",
    assigneeId: "",
    customerName: "",
    customerMobile: "",
    articleReceived: ""
  });

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    // ✅ Mobile: only digits allowed
    if (name === "customerMobile") {
      if (!/^\d*$/.test(value)) return;
    }

    setTask({ ...task, [name]: value });
  }

  async function loadWorkers() {
    try {
      const res = await fetch("http://localhost:4000/auth/all-workers");
      const data = await res.json();
      setWorkers(data);
    } catch {
      toast.error("Failed to load workers");
    }
  }

  async function create() {
    // 🔴 Required fields check
    if (
      !task.title ||
      !task.description ||
      !task.assigneeId ||
      !task.customerName ||
      !task.customerMobile ||
      !task.articleReceived
    ) {
      toast.warning("Please fill all required fields");
      return;
    }

    // 🔴 Mobile validation (exactly 10 digits)
    if (!/^\d{10}$/.test(task.customerMobile)) {
      toast.error("Customer mobile number must be exactly 10 digits");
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

      // ✅ Show backend-generated Task ID
      setCreatedTaskId(data.task.id);

      // reset form
      setTask({
        title: "",
        description: "",
        assigneeId: "",
        customerName: "",
        customerMobile: "",
        articleReceived: ""
      });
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
          Create a task with customer details
        </p>

        {/* ✅ Task ID (Read-only display) */}
        {createdTaskId && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-sm text-green-800">
              Task created successfully
              <br />
              <span className="font-semibold">
                Task ID: #{createdTaskId}
              </span>
            </p>
          </div>
        )}

        {/* Task Title */}
        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1">
            Task Title *
          </label>
          <input
            name="title"
            value={task.title}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2"
          />
        </div>

        {/* Description */}
        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1">
            Description *
          </label>
          <textarea
            name="description"
            value={task.description}
            onChange={handleChange}
            rows={4}
            className="w-full border rounded-lg px-4 py-2"
          />
        </div>

        {/* Customer Name */}
        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1">
            Customer Name *
          </label>
          <input
            name="customerName"
            value={task.customerName}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2"
          />
        </div>

        {/* Customer Mobile */}
        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1">
            Customer Mobile *
          </label>
          <input
            name="customerMobile"
            value={task.customerMobile}
            onChange={handleChange}
            maxLength={10}
            placeholder="10 digit mobile number"
            className="w-full border rounded-lg px-4 py-2"
          />
        </div>

        {/* Article Received (FREE TEXT STRING) */}
        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1">
            Article Received *
          </label>
          <input
            name="articleReceived"
            value={task.articleReceived}
            onChange={handleChange}
            placeholder="Eg: Laptop, Documents, Mobile, Parcel"
            className="w-full border rounded-lg px-4 py-2"
          />
        </div>

        {/* Assign Worker */}
        <div className="mb-8">
          <label className="block text-sm font-semibold mb-1">
            Assign To *
          </label>
          <select
            name="assigneeId"
            value={task.assigneeId}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2 bg-white"
          >
            <option value="">Select a worker</option>
            {workers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.email})
              </option>
            ))}
          </select>
        </div>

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
