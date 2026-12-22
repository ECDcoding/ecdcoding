import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import TechFranchise from "@/pages/TechFranchise";

export const Route = createFileRoute("/tech-franchise")({
  component: () => (
    <ProtectedRoute>
      <TechFranchise />
    </ProtectedRoute>
  ),
});
