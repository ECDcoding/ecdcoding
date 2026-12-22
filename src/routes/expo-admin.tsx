import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import ExpoAdminDashboard from "@/pages/ExpoAdminDashboard";

export const Route = createFileRoute("/expo-admin")({
  component: () => (
    <ProtectedRoute>
      <ExpoAdminDashboard />
    </ProtectedRoute>
  ),
});
