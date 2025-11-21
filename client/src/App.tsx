import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";

// Pages
import Home from "@/pages/Home";
import Watch from "@/pages/Watch";
import Episodes from "@/pages/Episodes";
import EpisodeDetail from "@/pages/EpisodeDetail";
import Highlights from "@/pages/Highlights";
import Hosts from "@/pages/Hosts";
import Guests from "@/pages/Guests";
import GuestDetail from "@/pages/GuestDetail";
import DorotheaStreams from "@/pages/DorotheaStreams";
import JaimeStreams from "@/pages/JaimeStreams";
import DarrenStreams from "@/pages/DarrenStreams";
import Schedule from "@/pages/Schedule";
import Sponsors from "@/pages/Sponsors";
import Contact from "@/pages/Contact";
import Board from "@/pages/Board";
import CategoryPage from "@/pages/CategoryPage";
import ThreadDetail from "@/pages/ThreadDetail";
import About from "@/pages/About";
import Press from "@/pages/Press";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import AdminSetup from "@/pages/AdminSetup";
import AdminDashboard from "@/pages/AdminDashboard";
import SponsorshipBuilder from "@/pages/SponsorshipBuilder";
import AdminProposals from "@/pages/AdminProposals";
import NotFound from "@/pages/not-found";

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
