import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import LessonVault0710 from "@/pages/LessonVault07-10";

export const Route = createFileRoute("/lesson-vault-07-10")({
  component: () => (
    <ProtectedRoute>
      <LessonVault0710 />
    </ProtectedRoute>
  ),
});
