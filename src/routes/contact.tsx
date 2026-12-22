import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import ContactUs from "@/pages/ContactUs";

export const Route = createFileRoute("/contact")({
  component: () => (
    <ProtectedRoute>
      <ContactUs />
    </ProtectedRoute>
  ),
});
