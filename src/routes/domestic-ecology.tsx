import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import DomesticEcology from "@/pages/DomesticEcology";

export const Route = createFileRoute("/domestic-ecology")({
  component: () => (
    <ProtectedRoute>
      <DomesticEcology />
    </ProtectedRoute>
  ),
});
