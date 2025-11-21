import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, lazy, Suspense } from "react";
import { PageLoader } from "@/components/PageLoader";

// Critical pages (loaded immediately)
import Home from "@/pages/Home";
import NotFound from "@/pages/not-found";

// Lazy-loaded pages (code-split for better performance)
const Watch = lazy(() => import("@/pages/Watch"));
const Episodes = lazy(() => import("@/pages/Episodes"));
const EpisodeDetail = lazy(() => import("@/pages/EpisodeDetail"));
const Highlights = lazy(() => import("@/pages/Highlights"));
const Hosts = lazy(() => import("@/pages/Hosts"));
const Guests = lazy(() => import("@/pages/Guests"));
const GuestDetail = lazy(() => import("@/pages/GuestDetail"));
const DorotheaStreams = lazy(() => import("@/pages/DorotheaStreams"));
const JaimeStreams = lazy(() => import("@/pages/JaimeStreams"));
const DarrenStreams = lazy(() => import("@/pages/DarrenStreams"));
const Schedule = lazy(() => import("@/pages/Schedule"));
const Sponsors = lazy(() => import("@/pages/Sponsors"));
const Contact = lazy(() => import("@/pages/Contact"));
const Board = lazy(() => import("@/pages/Board"));
const CategoryPage = lazy(() => import("@/pages/CategoryPage"));
const ThreadDetail = lazy(() => import("@/pages/ThreadDetail"));
const About = lazy(() => import("@/pages/About"));
const Press = lazy(() => import("@/pages/Press"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Terms = lazy(() => import("@/pages/Terms"));
const AdminSetup = lazy(() => import("@/pages/AdminSetup"));
const AdminDashboard = lazy(() => import("@/pages/AdminDashboard"));
const SponsorshipBuilder = lazy(() => import("@/pages/SponsorshipBuilder"));
const AdminProposals = lazy(() => import("@/pages/AdminProposals"));

function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return null;
}

function Router() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/watch" component={Watch} />
          <Route path="/episodes" component={Episodes} />
          <Route path="/episodes/:slug" component={EpisodeDetail} />
          <Route path="/highlights" component={Highlights} />
          <Route path="/hosts" component={Hosts} />
          <Route path="/guests" component={Guests} />
          <Route path="/guests/:slug" component={GuestDetail} />
          <Route path="/dorothea-streams" component={DorotheaStreams} />
          <Route path="/jaime-streams" component={JaimeStreams} />
          <Route path="/darren-streams" component={DarrenStreams} />
          <Route path="/schedule" component={Schedule} />
          <Route path="/sponsors" component={Sponsors} />
          <Route path="/contact" component={Contact} />
          <Route path="/board" component={Board} />
          <Route path="/board/:slug/:id" component={ThreadDetail} />
          <Route path="/board/:slug" component={CategoryPage} />
          <Route path="/about" component={About} />
          <Route path="/press" component={Press} />
          <Route path="/privacy" component={Privacy} />
          <Route path="/terms" component={Terms} />
          <Route path="/admin/setup" component={AdminSetup} />
          <Route path="/admin/dashboard" component={AdminDashboard} />
          <Route path="/admin/sponsorship-builder" component={SponsorshipBuilder} />
          <Route path="/admin/proposals" component={AdminProposals} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </>
  );
}

function App() {
  // Apply dark theme by default
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
