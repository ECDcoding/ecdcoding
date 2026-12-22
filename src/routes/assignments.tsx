import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import Assignments from "@/pages/Assignments";

export const Route = createFileRoute("/assignments")({
  component: () => (
    <ProtectedRoute>
      <Assignments />
    </ProtectedRoute>
  ),
});
