import { useState, useEffect } from "react";
import API from "../api";

export default function CreateTask() {
  const [title, setTitle] = useState("");
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);

  const [assignedTo, setAssignedTo] = useState("");
  const [project, setProject] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setDataLoading(true);

        const projectRes = await API.get("/api/projects");
        setProjects(projectRes.data || []);

        if (user.role === "admin") {
          const usersRes = await API.get("/api/auth/users");
          setUsers(usersRes.data || []);
        }

      } catch (err) {
        console.error(err);
        setError("Failed to load data");
      } finally {
        setDataLoading(false);
      }
    };

    fetchData();
  }, []);

  const createTask = async () => {
    if (!title.trim() || !project) {
      return setError("Title and Project are required");
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await API.post("/api/tasks", {
        title,
        assignedTo: assignedTo || null,
        project,
        dueDate: dueDate || null
      });

      setSuccess("Task created successfully");

      setTitle("");
      setAssignedTo("");
      setProject("");
      setDueDate("");

      setTimeout(() => setSuccess(""), 2000);

    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-5">

      <h2 className="text-lg font-semibold mb-4">
        Create Task
      </h2>

      {error && (
        <div className="bg-red-100 text-red-600 px-3 py-2 rounded mb-3 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 text-green-700 px-3 py-2 rounded mb-3 text-sm">
          {success}
        </div>
      )}

      {dataLoading ? (
        <div className="text-sm text-gray-500 mb-3">
          Loading data...
        </div>
      ) : (
        <>

          <div className="mb-3">
            <label className="text-sm text-gray-600">Task Title</label>
            <input
              className="w-full border rounded-lg px-3 py-2 mt-1"
              placeholder="Enter task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {user.role === "admin" && (
            <div className="mb-3">
              <label className="text-sm text-gray-600">Assign User</label>
              <select
                className="w-full border rounded-lg px-3 py-2 mt-1"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                <option value="">Optional</option>
                {users.map(u => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mb-3">
            <label className="text-sm text-gray-600">Project *</label>
            <select
              className="w-full border rounded-lg px-3 py-2 mt-1"
              value={project}
              onChange={(e) => setProject(e.target.value)}
            >
              <option value="">Select Project</option>
              {projects.map(p => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="text-sm text-gray-600">Due Date</label>
            <input
              type="date"
              className="w-full border rounded-lg px-3 py-2 mt-1"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <button
            onClick={createTask}
            disabled={loading}
            className={`w-full py-2 rounded-lg text-white ${
              loading
                ? "bg-gray-400"
                : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {loading ? "Creating..." : "Add Task"}
          </button>
        </>
      )}

    </div>
  );
}