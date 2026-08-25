const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Une erreur est survenue.");
  }

  return data;
}

export const api = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  me: (token) => request("/auth/me", { token }),

  listBoards: (token) => request("/boards", { token }),
  createBoard: (token, name) => request("/boards", { method: "POST", body: { name }, token }),
  getBoard: (token, id) => request(`/boards/${id}`, { token }),
  deleteBoard: (token, id) => request(`/boards/${id}`, { method: "DELETE", token }),

  createColumn: (token, payload) => request("/columns", { method: "POST", body: payload, token }),
  updateColumn: (token, id, payload) =>
    request(`/columns/${id}`, { method: "PATCH", body: payload, token }),
  deleteColumn: (token, id) => request(`/columns/${id}`, { method: "DELETE", token }),

  createTask: (token, payload) => request("/tasks", { method: "POST", body: payload, token }),
  updateTask: (token, id, payload) =>
    request(`/tasks/${id}`, { method: "PATCH", body: payload, token }),
  deleteTask: (token, id) => request(`/tasks/${id}`, { method: "DELETE", token }),
};
