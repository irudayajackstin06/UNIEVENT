import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import StudentDashboard from "./pages/StudentDashboard";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import EventsManagement from "./pages/EventsManagement";
import Events from "./pages/Events";
import AdminAnalytics from "./pages/AdminAnalytics";
import CreateEvent from "./pages/CreateEvent";
import AdminRegistrations from "./pages/AdminRegistrations";
import SuperAdminUsers from "./pages/SuperAdminUsers";
import SuperAdminRegistrations from "./pages/SuperAdminRegistrations";
import Notification from "./pages/Notification";
import NotFound from "./pages/NotFound";
import RequireAuth, { RequireRole, RequireRoles } from "./lib/RequireAuth";
import ProfilePage from "./pages/ProfilePage";
import Setting from "./pages/Setting";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/events" element={<Events />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
          <Route path="/student-dashboard" element={<RequireRole role="student"><StudentDashboard /></RequireRole>} />
          <Route path="/admin-dashboard" element={<RequireRole role="admin"><AdminDashboard /></RequireRole>} />
          <Route path="/super-admin" element={<RequireRole role="superadmin"><SuperAdminDashboard /></RequireRole>} />
          <Route path="/events-management" element={<RequireAuth><EventsManagement /></RequireAuth>} />
          <Route path="/Notification" element={<RequireAuth><Notification /></RequireAuth>} />
          <Route path="/create-event" element={<RequireRole role="admin"><CreateEvent /></RequireRole>} />
          <Route path="/admin-registrations" element={<RequireRole role="admin"><AdminRegistrations /></RequireRole>} />
          <Route path="/super-admin/users" element={<RequireRole role="superadmin"><SuperAdminUsers /></RequireRole>} />
          <Route path="/super-admin/registrations" element={<RequireRole role="superadmin"><SuperAdminRegistrations /></RequireRole>} />
          <Route path="/AdminAnalytics" element={<RequireAuth><AdminAnalytics /></RequireAuth>} />
          <Route path="/ProfilePage" element={<RequireAuth><ProfilePage /></RequireAuth>} />
          <Route path="/setting" element={<RequireAuth><Setting /></RequireAuth>} /> 
          <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
