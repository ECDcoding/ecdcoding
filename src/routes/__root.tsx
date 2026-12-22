import { useEffect, type ReactNode } from "react";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouter,
} from "@tanstack/react-router";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import CookieConsent from "@/components/CookieConsent";
import { AuthProfileCompleter } from "@/components/AuthProfileCompleter";
import { AnnualPaymentPrompt } from "@/components/AnnualPaymentPrompt";
import ErrorBoundary from "@/components/ErrorBoundary";
import NotFound from "@/pages/NotFound";
import { useLocation } from "@/lib/router-compat";
import { installRuntimeErrorLogger } from "@/lib/runtimeErrorLogger";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import appCss from "../styles.css?url";

const SHARE_IMAGE =
  "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/b580cd6d-4f9f-4753-9e39-b8266e29344c/id-preview-72edf4c9--9ad76001-6b51-460f-a9da-27a8c4599f5e.lovable.app-1777548946166.png";

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ECDcoding",
  url: "https://www.ecdcoding.co.za",
  logo: "https://www.ecdcoding.co.za/favicon.png",
};

const EXPO_EVENT_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: "ECD Coding and Robotics Expo",
  startDate: "2026-06-09",
  endDate: "2026-06-11",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  eventStatus: "https://schema.org/EventScheduled",
  location: {
    "@type": "Place",
    name: "Nasrec Expo Centre",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Soweto",
      addressRegion: "Gauteng",
      addressCountry: "ZA",
    },
  },
  organizer: {
    "@type": "Organization",
    name: "ECDcoding",
    url: "https://www.ecdcoding.co.za",
  },
  url: "https://ecdcoding.co.za/ecd-expo-2026",
};

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: "ECDcoding — Empowering Tech-Savvy Kids in South Africa" },
      {
        name: "description",
        content:
          "ECDcoding empowers tech-savvy kids in South Africa with CAPS-aligned coding, robotics and early-childhood lessons for ages 4–12.",
      },
      { name: "author", content: "Lovable" },
      { name: "facebook-domain-verification", content: "hq9mjwl2ldn5y4vp6ygw4smuxlhpzs" },
      {
        name: "google-site-verification",
        content: "wgqyWa1SuR1b_KOEMo5ylZEH7yZbXAZ0FkLrcUQ6bC8",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: SHARE_IMAGE },
      { property: "og:title", content: "ECDcoding — Tech Education for Kids" },
      {
        property: "og:description",
        content:
          "CAPS-aligned coding, robotics and early-childhood lessons that empower tech-savvy kids in South Africa and beyond.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@lovable_dev" },
      { name: "twitter:image", content: SHARE_IMAGE },
      { name: "twitter:title", content: "ECDcoding — Tech Education for Kids" },
      {
        name: "twitter:description",
        content:
          "CAPS-aligned coding, robotics and early-childhood lessons that empower tech-savvy kids in South Africa and beyond.",
      },
      { name: "theme-color", content: "#0a1f44" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "ECDcoding" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bungee+Shade&display=swap",
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "shortcut icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
      { rel: "apple-touch-icon", sizes: "192x192", href: "/icon-192.png" },
      { rel: "manifest", href: "/manifest.json" },
    ],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(ORGANIZATION_JSON_LD) },
      { type: "application/ld+json", children: JSON.stringify(EXPO_EVENT_JSON_LD) },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootError,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/**
 * Re-mounts the error boundary on every navigation so a crash on one page
 * doesn't keep the fallback stuck when the user navigates elsewhere.
 */
function RouteBoundary({ children }: { children: ReactNode }) {
  const location = useLocation();
  return (
    <ErrorBoundary key={location.pathname} name={location.pathname}>
      {children}
    </ErrorBoundary>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // ported from main.tsx
  useEffect(() => {
    installRuntimeErrorLogger();
  }, []);

  return (
    <ErrorBoundary name="root">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <CookieConsent />
          <ErrorBoundary name="auth-profile-completer">
            <AuthProfileCompleter />
          </ErrorBoundary>
          <ErrorBoundary name="annual-payment-prompt">
            <AnnualPaymentPrompt />
          </ErrorBoundary>
          <RouteBoundary>
            <Outlet />
          </RouteBoundary>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

function RootError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-8 text-center shadow-lg">
        <h1 className="text-xl font-semibold text-foreground">This page didn't load</h1>
        <p className="text-sm text-muted-foreground">
          Something went wrong on our side. Please try again.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <Link
            to="/"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
