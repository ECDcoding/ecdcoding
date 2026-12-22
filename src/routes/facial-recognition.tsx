import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import FacialRecognition from "@/pages/FacialRecognition";

export const Route = createFileRoute("/facial-recognition")({
  component: () => (
    <ProtectedRoute>
      <FacialRecognition />
    </ProtectedRoute>
  ),
});
