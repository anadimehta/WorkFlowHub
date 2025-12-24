const API_URL = "http://localhost:4000";

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  return res.json();
}

export async function getTasks(token: string, shopId: string) {
  const res = await fetch(`${API_URL}/tasks?shopId=${shopId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return res.json();
}

export async function fetchTasks() {
  const res = await fetch("http://localhost:4000/tasks");
  return res.json();
}

export async function fetchTaskById(id: number) {
  const res = await fetch(`http://localhost:4000/tasks/${id}`);
  return res.json();
}

export async function createTask(title: string, description: string) {
  const res = await fetch("http://localhost:4000/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description })
  });

  return res.json();
}

export async function updateTaskStatus(id: number, status: string) {
  const res = await fetch(`http://localhost:4000/tasks/${id}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });

  return res.json();
}

export async function addRemark(taskId: number, text: string) {
  const userId = Number(localStorage.getItem("userId"));

  const res = await fetch(
    `http://localhost:4000/tasks/${taskId}/status`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: null,
        remarks: text,
        userId
      })
    }
  );

  if (!res.ok) {
    throw new Error("Failed to add remark");
  }

  return res.json();
}


