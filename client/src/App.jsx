import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import CreateTask from "./pages/CreateTask";
import CreateProject from "./pages/CreateProject";
import Kanban from "./pages/Kanban";
import AdminPanel from "./pages/AdminPanel";
import Layout from "./components/Layout";

const ProtectedRoute = ({ children }) => {
  return localStorage.getItem("token")
    ? children
    : <Navigate to="/" />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        <Route path="/" element={<Auth />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="kanban" element={<Kanban />} />
          <Route path="create-task" element={<CreateTask />} />
          <Route path="create-project" element={<CreateProject />} />
          <Route path="admin" element={<AdminPanel />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;