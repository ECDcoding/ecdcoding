import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import LearnerProgressReport from "@/pages/LearnerProgressReport";

export const Route = createFileRoute("/learner-progress-report")({
  component: () => (
    <ProtectedRoute>
      <LearnerProgressReport />
    </ProtectedRoute>
  ),
});
