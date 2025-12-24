import { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
}

export default function Approvals() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [approvingId, setApprovingId] = useState<number | null>(null);

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/auth/pending-users");
      const data = await res.json();
      setUsers(data);
    } catch {
      toast.error("Failed to load pending users");
    } finally {
      setLoading(false);
    }
  }

  async function approve(id: number) {
    setApprovingId(id);
    try {
      await fetch(`http://localhost:4000/auth/approve/${id}`, {
        method: "POST"
      });
      toast.success("User approved successfully ✅");
      loadUsers();
    } catch {
      toast.error("Approval failed");
    } finally {
      setApprovingId(null);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="min-h-screen p-4 sm:p-6 bg-gray-100">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">
        Pending Approvals
      </h1>

      {loading && (
        <p className="text-gray-500">Loading pending users...</p>
      )}

      {!loading && users.length === 0 && (
        <p className="text-gray-500">
          No pending approvals 🎉
        </p>
      )}

      <div className="space-y-4">
        {users.map((u) => (
          <div
            key={u.id}
            className="bg-white p-4 shadow rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <div>
              <p className="font-semibold">{u.name}</p>
              <p className="text-sm text-gray-600">{u.email}</p>
              <p className="text-sm text-gray-600">{u.phone}</p>
            </div>

            <button
              onClick={() => approve(u.id)}
              disabled={approvingId === u.id}
              className={`px-4 py-2 rounded text-white transition ${
                approvingId === u.id
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {approvingId === u.id ? "Approving..." : "Approve"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
