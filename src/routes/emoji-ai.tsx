import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import EmojiAI from "@/pages/EmojiAI";

export const Route = createFileRoute("/emoji-ai")({
  component: () => (
    <ProtectedRoute>
      <EmojiAI />
    </ProtectedRoute>
  ),
});
