import { createFileRoute } from "@tanstack/react-router";
import PaymentCancelled from "@/pages/PaymentCancelled";

export const Route = createFileRoute("/payment-cancelled")({
  component: PaymentCancelled,
});
