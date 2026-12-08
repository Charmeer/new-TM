import { lazy, Suspense, useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { TripProvider, useTrip } from "@/context/TripContext";
import { startBackendWarmup } from "@/services/api";
import {
  consumeCommunityAuthReturnPath,
  peekCommunityAuthReturnPath,
} from "@/lib/communityAuthRedirect";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";

const Onboarding = lazy(() => import("@/pages/Onboarding"));
const Auth = lazy(() => import("@/pages/Auth"));
const DashboardLayout = lazy(() => import("@/pages/Dashboard"));
const DashboardHome = lazy(() => import("@/pages/DashboardHome"));
const AgentWeather = lazy(() => import("@/pages/AgentWeather"));
const AgentDisruption = lazy(() => import("@/pages/AgentDisruption"));
const AgentDriving = lazy(() => import("@/pages/AgentDriving"));
const AgentCuisine = lazy(() => import("@/pages/AgentCuisine"));
const AgentCulture = lazy(() => import("@/pages/AgentCulture"));
const AgentBudget = lazy(() => import("@/pages/AgentBudget"));
const AgentLanguage = lazy(() => import("@/pages/AgentLanguage"));
const CommunityLanding = lazy(() => import("@/pages/CommunityLanding"));
const CommunityFeed = lazy(() => import("@/pages/CommunityFeed"));
const CommunityPostDetail = lazy(() => import("@/pages/CommunityPostDetail"));
const CommunityProfile = lazy(() => import("@/pages/CommunityProfile"));

const queryClient = new QueryClient();

function CommunityRouteFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-screen paper-texture flex items-center justify-center p-8 text-[#163E48]"
    >
      <span className="font-display uppercase tracking-wider text-lg text-[#1F4F5B]">
        Loading Community…
      </span>
    </div>
  );
}

function DashboardRoutes() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/dashboard" component={DashboardHome} />
        <Route path="/dashboard/weather" component={AgentWeather} />
        <Route path="/dashboard/disruption" component={AgentDisruption} />
        <Route path="/dashboard/driving" component={AgentDriving} />
        <Route path="/dashboard/cuisine" component={AgentCuisine} />
        <Route path="/dashboard/culture" component={AgentCulture} />
        <Route path="/dashboard/budget" component={AgentBudget} />
        <Route path="/dashboard/language" component={AgentLanguage} />
      </Switch>
    </DashboardLayout>
  );
}

function AppRouter() {
  useTrip();
  const { user } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (user && peekCommunityAuthReturnPath() && location !== "/auth") {
      const target = consumeCommunityAuthReturnPath();
      if (target && target !== location) {
        setLocation(target);
        window.scrollTo({ top: 0 });
      }
    }
  }, [user, location, setLocation]);

  return (
    <Suspense fallback={<CommunityRouteFallback />}>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/plan" component={Onboarding} />
        <Route path="/auth" component={Auth} />
        <Route path="/community" component={CommunityLanding} />
        <Route path="/community/feed" component={CommunityFeed} />
        <Route path="/community/post/:postId" component={CommunityPostDetail} />
        <Route path="/u/:username" component={CommunityProfile} />
        <Route path="/dashboard" component={DashboardRoutes} />
        <Route path="/dashboard/:rest*" component={DashboardRoutes} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  useEffect(() => startBackendWarmup(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <TripProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-[#FFEBAF] focus:px-4 focus:py-2 focus:text-[#163E48] focus:font-bold focus:shadow-md"
            >
              Skip to main content
            </a>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <AppRouter />
            </WouterRouter>
          </TripProvider>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
