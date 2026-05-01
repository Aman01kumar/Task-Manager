import { useEffect, useState } from "react";
import API from "../api";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export default function Kanban() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    user = {};
  }

  
  useEffect(() => {

    const fetchTasks = async () => {
      try {
        const res = await API.get("/api/tasks");
        setTasks(res.data || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load tasks");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const columns = [
    { key: "todo", label: "To Do", color: "bg-gray-200" },
    { key: "in-progress", label: "In Progress", color: "bg-yellow-100" },
    { key: "done", label: "Done", color: "bg-green-100" },
  ];

  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const { draggableId, destination } = result;

    const prevTasks = [...tasks];

    const updated = tasks.map((t) =>
      t._id === draggableId
        ? { ...t, status: destination.droppableId }
        : t
    );

    setTasks(updated);

    try {
      await API.put(`/api/tasks/${draggableId}`, {
        status: destination.droppableId,
      });
    } catch {
      alert("Update failed");
      setTasks(prevTasks);
    }
  };

  const updateStatus = async (id, status) => {
    const prevTasks = [...tasks];

    setTasks((prev) =>
      prev.map((t) =>
        t._id === id ? { ...t, status } : t
      )
    );

    try {
      await API.put(`/api/tasks/${id}`, { status });
    } catch {
      alert("Status update failed");
      setTasks(prevTasks);
    }
  };

  const deleteTask = async (id) => {
    if (user?.role !== "admin") {
      return alert("Only admin can delete tasks");
    }

    if (!window.confirm("Delete this task?")) return;

    try {
      await API.delete(`/api/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch {
      alert("Delete failed");
    }
  };

  if (loading) return <div className="p-6">Loading board...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow">
      <h2 className="text-lg font-semibold mb-4">Kanban Board</h2>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid md:grid-cols-3 gap-4">

          {columns.map((col) => (
            <Droppable droppableId={col.key} key={col.key}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`p-4 rounded-xl min-h-[350px] ${col.color}`}
                >
                  <div className="flex justify-between mb-3">
                    <h3 className="font-semibold">{col.label}</h3>
                    <span className="text-xs bg-white px-2 py-1 rounded">
                      {tasks.filter((t) => t.status === col.key).length}
                    </span>
                  </div>

                  {tasks
                    .filter((t) => t.status === col.key)
                    .map((task, index) => (
                      <Draggable
                        key={task._id}
                        draggableId={task._id}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="bg-white p-3 mb-3 rounded-lg shadow hover:shadow-md transition"
                          >
                            <h4 className="font-medium">{task.title}</h4>

                            <p className="text-xs text-gray-500 mt-1">
                              {task.project?.name || "No Project"}
                            </p>

                            <p className="text-xs text-gray-500">
                              {task.assignedTo?.name || "Unassigned"}
                            </p>

                            <select
                              value={task.status}
                              onChange={(e) =>
                                updateStatus(task._id, e.target.value)
                              }
                              className="mt-2 w-full border rounded p-1 text-sm"
                            >
                              <option value="todo">Todo</option>
                              <option value="in-progress">In Progress</option>
                              <option value="done">Done</option>
                            </select>

                            {user?.role === "admin" && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation(); 
                                  deleteTask(task._id);
                                }}
                                className="mt-2 w-full bg-red-500 hover:bg-red-600 text-white text-xs py-1 rounded"
                              >
                                Delete
                              </button>
                            )}

                          </div>
                        )}
                      </Draggable>
                    ))}

                  {provided.placeholder}

                  {tasks.filter((t) => t.status === col.key).length === 0 && (
                    <p className="text-xs text-gray-500">No tasks</p>
                  )}
                </div>
              )}
            </Droppable>
          ))}

        </div>
      </DragDropContext>
    </div>
  );
}