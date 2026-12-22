import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import PaymentForm from "@/pages/PaymentForm";

export const Route = createFileRoute("/payment")({
  component: () => (
    <ProtectedRoute>
      <PaymentForm />
    </ProtectedRoute>
  ),
});
