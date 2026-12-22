import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import Transportation from "@/pages/Transportation";

export const Route = createFileRoute("/transportation")({
  component: () => (
    <ProtectedRoute>
      <Transportation />
    </ProtectedRoute>
  ),
});
