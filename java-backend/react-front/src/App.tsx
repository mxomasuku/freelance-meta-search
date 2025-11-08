import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ClientDashboard from "./pages/ClientDashboard";
import TalentDashboard from "./pages/TalentDashboard";
import { RequireAuth, RequireRole } from "./state/guards";

export default function App(): React.JSX.Element {
  return (
    <Routes>
      {/* Default redirect to login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected: Client dashboard */}
      <Route
        path="/client"
        element={
          <RequireAuth>
            <RequireRole role="client">
              <ClientDashboard />
            </RequireRole>
          </RequireAuth>
        }
      />

      {/* Protected: Client viewing a Talent profile
      <Route
        path="/client/talent/:id"
        element={
          <RequireAuth>
            <RequireRole role="client">
              <TalentProfilePage />
            </RequireRole>
          </RequireAuth>
        }
      /> */}

      {/* Protected: Talent dashboard */}
      <Route
        path="/talent"
        element={
          <RequireAuth>
            <RequireRole role="talent">
              <TalentDashboard />
            </RequireRole>
          </RequireAuth>
        }
      />

      {/* Fallback: redirect any unknown routes */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}