import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import UsersMedia from "@/pages/UsersMedia";

export const Route = createFileRoute("/users-media")({
  component: () => (
    <ProtectedRoute>
      <UsersMedia />
    </ProtectedRoute>
  ),
});
