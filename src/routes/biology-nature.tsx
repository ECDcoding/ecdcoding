import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import BiologyNature from "@/pages/BiologyNature";

export const Route = createFileRoute("/biology-nature")({
  component: () => (
    <ProtectedRoute>
      <BiologyNature />
    </ProtectedRoute>
  ),
});
