import { Routes, Route, Navigate } from "react-router-dom";
import { PublicLayout } from "./layouts/PublicLayout";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { Protected, roleHome } from "./components/Protected";
import { useAuth } from "./lib/auth";
import Home from "./pages/public/Home";
import HowItWorks from "./pages/public/HowItWorks";
import Track from "./pages/public/Track";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import Faq from "./pages/public/Faq";
import Privacy from "./pages/public/Privacy";
import Terms from "./pages/public/Terms";
import NotFound from "./pages/public/NotFound";
import Unauthorized from "./pages/public/Unauthorized";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import VerifyEmail from "./pages/auth/VerifyEmail";
import CitizenDashboard from "./pages/citizen/Dashboard";
import ReportIssue from "./pages/citizen/ReportIssue";
import MyComplaints from "./pages/citizen/MyComplaints";
import ComplaintDetail from "./pages/citizen/ComplaintDetail";
import CitizenNotifications from "./pages/citizen/Notifications";
import CitizenProfile from "./pages/citizen/Profile";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminComplaints from "./pages/admin/Complaints";
import AdminComplaintDetail from "./pages/admin/ComplaintDetail";
import AdminMap from "./pages/admin/Map";
import AdminWorkers from "./pages/admin/Workers";
import AdminAssignments from "./pages/admin/Assignments";
import AdminUsers from "./pages/admin/Users";
import AdminAnalytics from "./pages/admin/Analytics";
import AdminDepartments from "./pages/admin/Departments";
import AdminNotifications from "./pages/admin/Notifications";
import AdminSettings from "./pages/admin/Settings";
import AdminMessages from "./pages/admin/Messages";
import WorkerDashboard from "./pages/worker/Dashboard";
import WorkerTasks from "./pages/worker/Tasks";
import WorkerTaskDetail from "./pages/worker/TaskDetail";
import WorkerNavigation from "./pages/worker/Navigation";
import WorkerCompleted from "./pages/worker/Completed";
import WorkerNotifications from "./pages/worker/Notifications";
import WorkerProfile from "./pages/worker/Profile";

function AuthedRedirect({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={roleHome(user.role)} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/track" element={<Track />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/login" element={<AuthedRedirect><Login /></AuthedRedirect>} />
        <Route path="/register" element={<AuthedRedirect><Register /></AuthedRedirect>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/citizen" element={<Protected roles={["CITIZEN"]}><DashboardLayout /></Protected>}>
        <Route path="dashboard" element={<CitizenDashboard />} />
        <Route path="report" element={<ReportIssue />} />
        <Route path="complaints" element={<MyComplaints />} />
        <Route path="complaints/:id" element={<ComplaintDetail />} />
        <Route path="notifications" element={<CitizenNotifications />} />
        <Route path="profile" element={<CitizenProfile />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="/admin" element={<Protected roles={["ADMIN"]}><DashboardLayout /></Protected>}>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="complaints/:id" element={<AdminComplaintDetail />} />
        <Route path="map" element={<AdminMap />} />
        <Route path="workers" element={<AdminWorkers />} />
        <Route path="assignments" element={<AdminAssignments />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="departments" element={<AdminDepartments />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="messages" element={<AdminMessages />} />`n        <Route path="settings" element={<AdminSettings />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="/worker" element={<Protected roles={["WORKER"]}><DashboardLayout /></Protected>}>
        <Route path="dashboard" element={<WorkerDashboard />} />
        <Route path="tasks" element={<WorkerTasks />} />
        <Route path="tasks/:id" element={<WorkerTaskDetail />} />
        <Route path="navigation" element={<WorkerNavigation />} />
        <Route path="repair/:id" element={<WorkerTaskDetail />} />
        <Route path="completed" element={<WorkerCompleted />} />
        <Route path="profile" element={<WorkerProfile />} />
        <Route path="notifications" element={<WorkerNotifications />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  );
}
