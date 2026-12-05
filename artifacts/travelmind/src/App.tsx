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
import Onboarding from "@/pages/Onboarding";
import Auth from "@/pages/Auth";
import DashboardLayout from "@/pages/Dashboard";
import DashboardHome from "@/pages/DashboardHome";
import AgentWeather from "@/pages/AgentWeather";
import AgentDisruption from "@/pages/AgentDisruption";
import AgentDriving from "@/pages/AgentDriving";
import AgentCuisine from "@/pages/AgentCuisine";
import AgentCulture from "@/pages/AgentCulture";
import AgentBudget from "@/pages/AgentBudget";
import AgentLanguage from "@/pages/AgentLanguage";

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
