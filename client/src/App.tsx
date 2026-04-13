import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Consult from "./pages/Consult";
import Imaging from "./pages/Imaging";
import Skin from "./pages/Skin";
import Encyclopedia from "./pages/Encyclopedia";
import History from "./pages/History";

function Router() {
  return (
    <div className="min-h-screen" style={{ background: "oklch(0.97 0.005 220)" }}>
      <Navbar />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/consult" component={Consult} />
        <Route path="/imaging" component={Imaging} />
        <Route path="/skin" component={Skin} />
        <Route path="/encyclopedia" component={Encyclopedia} />
        <Route path="/history" component={History} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
