import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

// Layouts
import MainLayout from "../layouts/MainLayout";

// Auth Pages
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import Onboarding from "../pages/Onboarding/Onboarding";

// Dashboard
import Dashboard from "../pages/Dashboard/Dashboard";

// Member Pages
import MembersList from "../pages/Members/MembersList";
import MemberDetail from "../pages/Members/MemberDetail";

// Setting Pages
import Settings from "../pages/Settings/Settings";

// Meeting Pages
import MeetingsList from "../pages/Meetings/MeetingsList";
import NewMeeting from "../pages/Meetings/NewMeeting";
import Processing from "../pages/Meetings/Processing";
import TranscriptMapping from "../pages/Meetings/TranscriptMapping";
import ReviewAI from "../pages/Meetings/ReviewAI";
import SyncResults from "../pages/Meetings/SyncResults";
import MeetingDetail from "../pages/Meetings/MeetingDetail";
import TrelloCallback from "../pages/Trellos/TrelloCallback";
import GoogleCallback from "../pages/Trellos/GoogleCallback";

// Higher Order Component for Protected Routes
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (!user?.is_onboarded && location.pathname !== "/onboarding")
    return <Navigate to="/onboarding" replace />;

  return children;
};

const OnboardingRoute = ({ children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.is_onboarded) return <Navigate to="/" replace />; // da onboard thi ra dashboard

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Onboarding route (usually shown after registration) */}
      <Route
        path="/onboarding"
        element={
          <OnboardingRoute>
            <Onboarding />
          </OnboardingRoute>
        }
      />

      {/* Main App Routes with Sidebar */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />

        {/* Meetings Flow */}
        <Route path="meetings">
          <Route index element={<MeetingsList />} />
          <Route path="new" element={<NewMeeting />} />
          <Route path=":id" element={<MeetingDetail />} />
          <Route path=":id/processing" element={<Processing />} />
          <Route path=":id/transcript" element={<TranscriptMapping />} />
          <Route path=":id/review-ai" element={<ReviewAI />} />
          <Route path=":id/sync-results" element={<SyncResults />} />
        </Route>

        {/* Member Management */}
        <Route path="members">
          <Route index element={<MembersList />} />
          <Route path="add" element={<MemberDetail />} />
          <Route path=":id/edit" element={<MemberDetail />} />
        </Route>

        {/* Settings */}
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="/trello/callback" element={<TrelloCallback />} />
      <Route path="/google/callback" element={<GoogleCallback />} />

      {/* 404 Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
