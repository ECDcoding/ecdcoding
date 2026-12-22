import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import LessonVault0406 from "@/pages/LessonVault04-06";

export const Route = createFileRoute("/lesson-vault-04-06")({
  component: () => (
    <ProtectedRoute>
      <LessonVault0406 />
    </ProtectedRoute>
  ),
});
