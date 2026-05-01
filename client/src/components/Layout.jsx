import { useState, useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    user = {};
  }

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const menu = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Kanban", path: "/kanban" },
    { name: "Create Task", path: "/create-task" },
    { name: "Create Project", path: "/create-project" },
    ...(user?.role === "admin" ? [{ name: "Admin", path: "/admin" }] : []),
  ];

  const [dark, setDark] = useState(false);

  useEffect(() => {
    const isDark = localStorage.getItem("theme") === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
      <div className="w-64 bg-white dark:bg-gray-800 shadow-lg flex flex-col">
        <div className="p-5 border-b dark:border-gray-700">
          <h1
            className="text-xl font-bold text-blue-600 cursor-pointer"
            onClick={() => navigate("/dashboard")}
          >
            Task Manager
          </h1>
        </div>

        <div className="flex-1 p-4 space-y-2">
          {menu.map((item) => (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`w-full text-left px-3 py-2 rounded transition ${
                location.pathname === item.path
                  ? "bg-blue-100 text-blue-600 dark:bg-blue-900"
                  : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="p-4 border-t dark:border-gray-700 space-y-2">
          <button
            onClick={() => setDark(!dark)}
            className="w-full bg-gray-200 dark:bg-gray-700 py-2 rounded text-gray-800 dark:text-white"
          >
            {dark ? "Light Mode" : "Dark Mode"}
          </button>

          <button
            onClick={logout}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="bg-white dark:bg-gray-800 shadow px-6 py-3 flex justify-between items-center">
          <h2 className="font-semibold capitalize text-gray-800 dark:text-white">
            {location.pathname.replace("/", "") || "dashboard"}
          </h2>

          <span className="text-sm text-gray-500 dark:text-gray-300 capitalize">
            {user?.role || "guest"}
          </span>
        </div>

        <div className="p-6 overflow-y-auto h-full">
          <Outlet />
        </div>
      </div>
    </div>
  );
}