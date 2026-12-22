import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import VerbalTestingSpace from "@/pages/VerbalTestingSpace";

export const Route = createFileRoute("/verbal-testing-space")({
  component: () => (
    <ProtectedRoute>
      <VerbalTestingSpace />
    </ProtectedRoute>
  ),
});
