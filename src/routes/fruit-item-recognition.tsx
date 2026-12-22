import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import FruitItemRecognition from "@/pages/FruitItemRecognition";

export const Route = createFileRoute("/fruit-item-recognition")({
  component: () => (
    <ProtectedRoute>
      <FruitItemRecognition />
    </ProtectedRoute>
  ),
});
