import { useEffect, useState } from "react";
import API from "../api";

export default function Dashboard() {
  
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await API.get("/api/tasks");
        setTasks(res.data || []);
      } catch {
        console.error("Failed to load tasks");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === "done").length;
  const pending = tasks.filter(t => t.status !== "done").length;
  const overdue = tasks.filter(
    t => t.dueDate && new Date(t.dueDate) < today && t.status !== "done"
  ).length;

  if (loading) return <p>Loading dashboard...</p>;

  return (

    <div className="space-y-6">

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Tasks" value={total} />
        <StatCard title="Completed" value={completed} color="green" />
        <StatCard title="Pending" value={pending} color="yellow" />
        <StatCard title="Overdue" value={overdue} color="red" />
      </div>

      <div className="bg-white rounded-xl shadow p-4">
        <h3 className="font-semibold mb-3">Recent Tasks</h3>

        {tasks.length === 0 ? (
          <p className="text-gray-500 text-sm">No tasks found</p>
        ) : (
          <div className="space-y-2">
            {tasks.slice(0, 5).map(task => {
              const isOverdue =
                task.dueDate &&
                new Date(task.dueDate) < today &&
                task.status !== "done";

              return (
                <div
                  key={task._id}
                  className="flex justify-between items-center border p-3 rounded"
                >
                  <div>
                    <p className="font-medium">{task.title}</p>

                    <p className="text-xs text-gray-500">
                      {task.project?.name}
                    </p>

                    {task.dueDate && (
                      <p
                        className={`text-xs ${
                          isOverdue ? "text-red-500" : "text-gray-500"
                        }`}
                      >
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                        {isOverdue && " (Overdue)"}
                      </p>
                    )}
                  </div>

                  {user?.role === "admin" && (
                    <button
                      onClick={() => deleteTask(task._id)}
                      className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                    >
                      Delete
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;

    try {
      await API.delete(`/api/tasks/${id}`);
      setTasks(prev => prev.filter(t => t._id !== id));
    } catch {
      alert("Delete failed");
    }
  }
}

function StatCard({ title, value, color = "blue" }) {
  const colors = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    yellow: "bg-yellow-100 text-yellow-600",
    red: "bg-red-100 text-red-600",
  };

  return (
    <div className={`p-4 rounded-xl ${colors[color]}`}>
      <p className="text-sm">{title}</p>
      <h2 className="text-xl font-bold">{value}</h2>
    </div>
  );
}