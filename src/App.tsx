import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Albums from "./pages/Albums";
import Kindergarten from "./pages/Kindergarten";
import School from "./pages/School";
import SchoolGrade4 from "./pages/SchoolGrade4";
import NotFound from "./pages/NotFound";
import ScrollToTopOnRouteChange from "./components/ScrollToTopOnRouteChange";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import PersonalDataConsent from "./pages/PersonalDataConsent";
import AnalyticsConsent from "./components/AnalyticsConsent";
import FamilyLanding from "./pages/FamilyLanding";
import { EntryTracking } from "@/lib/familyTracking";

const queryClient = new QueryClient();

const App = () => {
  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <EntryTracking />
        <ScrollToTopOnRouteChange />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/albums" element={<Albums />} />
          <Route path="/kindergarten" element={<Kindergarten />} />
          <Route path="/school/4" element={<SchoolGrade4 />} />
          <Route path="/school/9-11" element={<School />} />
          <Route path="/school" element={<School />} />
          <Route path="/family" element={<FamilyLanding />} />
          <Route path="/gift" element={<FamilyLanding gift />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/personal-data-consent" element={<PersonalDataConsent />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <AnalyticsConsent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);
};

export default App;
