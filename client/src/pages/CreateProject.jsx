import { useState } from "react";
import API from "../api";

export default function CreateProject() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const createProject = async () => {

    const trimmedName = name.trim();

    if (!trimmedName) {
      return setError("Project name is required");
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await API.post("/api/projects", { name: trimmedName });

      setSuccess("Project created successfully");
      setName("");

      setTimeout(() => setSuccess(""), 2000);

    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-5">

      <h2 className="text-lg font-semibold mb-4">
        Create Project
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

      <input
        type="text"
        disabled={loading}
        className="w-full border rounded-lg px-3 py-2 mb-3 focus:ring-2 focus:ring-green-400 outline-none disabled:bg-gray-100"
        placeholder="Enter project name..."
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError("");
        }}
        onKeyDown={(e) => e.key === "Enter" && createProject()}
      />

      <button
        onClick={createProject}
        disabled={loading}
        className={`w-full py-2 rounded-lg text-white font-medium transition ${
          loading
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-green-500 hover:bg-green-600"
        }`}
      >
        {loading ? "Creating..." : "Add Project"}
      </button>

    </div>
  );
}