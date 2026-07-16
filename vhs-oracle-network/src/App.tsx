import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

// Code-split the host dossier route — it pulls in its own VHS segment SVG and
// is only reached from the HOSTS grid, so there's no need to ship it in the
// home-page chunk.
const HostBio = lazy(() => import("./pages/HostBio.tsx"));

const TuningSignalFallback = () => (
  <div className="min-h-screen bg-void flex items-center justify-center">
    <div className="font-osd text-neon-green text-glow-green text-2xl flicker">
      ▌ TUNING SIGNAL…
    </div>
  </div>
);

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<TuningSignalFallback />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/host/:handle" element={<HostBio />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
