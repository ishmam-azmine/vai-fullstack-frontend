import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Tasks from "./pages/Tasks";
import Annotate from "./pages/Annotate";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />

      <Route
        path="/tasks"
        element={
          <ProtectedRoute>
            <Tasks />
          </ProtectedRoute>
        }
      />

      <Route
        path="/annotate"
        element={
          <ProtectedRoute>
            <Annotate />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;