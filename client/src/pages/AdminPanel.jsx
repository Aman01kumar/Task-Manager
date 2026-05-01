import { useEffect, useState } from "react";
import API from "../api";

export default function AdminPanel() {

  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const [errorUsers, setErrorUsers] = useState("");
  const [errorProjects, setErrorProjects] = useState("");

  const [deletingId, setDeletingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    if (user?.role !== "admin") return;

    const fetchUsers = async () => {
      try {
        const res = await API.get("/auth/users");
        setUsers(res.data || []);
      } catch (err) {
        console.error(err);
        setErrorUsers("Failed to load users");
      } finally {
        setLoadingUsers(false);
      }
    };

    const fetchProjects = async () => {
      try {
        const res = await API.get("/projects");
        setProjects(res.data || []);
      } catch (err) {
        console.error(err);
        setErrorProjects("Failed to load projects");
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchUsers();
    fetchProjects();

  }, [user]); 

  if (user?.role !== "admin") {
    return (
      <div className="p-6 text-red-500 font-medium">
        Access denied (Admin only)
      </div>
    );
  }

  const deleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;

    try {
      setDeletingId(id);
      await API.delete(`/projects/${id}`);

      setProjects(prev =>
        prev.filter(p => p._id !== id)
      );

    } catch (err) {
      console.error(err);
      alert("Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">

      <h2 className="text-2xl font-bold">
        Admin Panel
      </h2>

      <div className="bg-white rounded-xl shadow-sm border p-5">
        <h3 className="font-semibold mb-3">Users</h3>

        {loadingUsers ? (
          <p className="text-gray-500 text-sm">Loading users...</p>
        ) : errorUsers ? (
          <p className="text-red-500 text-sm">{errorUsers}</p>
        ) : users.length === 0 ? (
          <p className="text-gray-500 text-sm">No users found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-gray-600">
                  <th className="p-2 text-left">Name</th>
                  <th className="p-2 text-left">Email</th>
                  <th className="p-2 text-left">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{u.name}</td>
                    <td className="p-2">{u.email}</td>
                    <td className="p-2 capitalize">
                      <span className={`px-2 py-1 rounded text-xs ${
                        u.role === "admin"
                          ? "bg-red-100 text-red-600"
                          : "bg-blue-100 text-blue-600"
                      }`}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-5">
        <h3 className="font-semibold mb-3">Projects</h3>

        {loadingProjects ? (
          <p className="text-gray-500 text-sm">Loading projects...</p>
        ) : errorProjects ? (
          <p className="text-red-500 text-sm">{errorProjects}</p>
        ) : projects.length === 0 ? (
          <p className="text-gray-500 text-sm">No projects found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-gray-600">
                  <th className="p-2 text-left">Project</th>
                  <th className="p-2 text-left">Created</th>
                  <th className="p-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(p => (
                  <tr key={p._id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{p.name}</td>
                    <td className="p-2">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-2 text-right">
                      <button
                        onClick={() => deleteProject(p._id)}
                        disabled={deletingId === p._id}
                        className={`px-3 py-1 rounded text-xs text-white ${
                          deletingId === p._id
                            ? "bg-gray-400"
                            : "bg-red-500 hover:bg-red-600"
                        }`}
                      >
                        {deletingId === p._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}