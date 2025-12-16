import { useEffect, useState } from "react";

export default function Approvals() {
  const [users, setUsers] = useState([]);

  async function loadUsers() {
    const res = await fetch("http://localhost:4000/auth/pending-users");
    const data = await res.json();
    setUsers(data);
  }

  async function approve(id: number) {
    await fetch(`http://localhost:4000/auth/approve/${id}`, {
      method: "POST"
    });
    loadUsers();
  }

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <h1 className="text-3xl font-bold mb-6">Pending Approvals</h1>

      <div className="space-y-4">
        {users.map((u: any) => (
          <div key={u.id} className="bg-white p-4 shadow rounded flex justify-between">
            <div>
              <p className="font-bold">{u.name}</p>
              <p>{u.email}</p>
              <p>{u.phone}</p>
            </div>
            <button
              onClick={() => approve(u.id)}
              className="bg-blue-600 text-white px-3 py-1 rounded"
            >
              Approve
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
