import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import PetOwnerDashboard from "./pages/PetOwnerDashboard";
import VetDashboard from "./pages/VetDashboard";
import CaretakerDashboard from "./pages/CaretakerDashboard";
import SettingsPage from "./pages/SettingsPage";
import BookServicePage from "./pages/BookServicePage";
import CommunityChatPage from "./pages/CommunityChatPage";
import PetProfilePage from "./pages/PetProfilePage";
import SmartMatchingPage from "./pages/SmartMatchingPage";
import EmergencyLocatorPage from "./pages/EmergencyLocatorPage";
import PaymentPage from "./pages/PaymentPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import ReportStoragePage from "./pages/ReportStoragePage";
import ChatbotLauncher from "./components/ChatbotLauncher";

function isAuthenticated() {
  return Boolean(localStorage.getItem("petconnect_token"));
}

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate replace to="/auth" />;
  }
  return children;
}

export default function App() {
  const location = useLocation();
  const hideChatbotLauncher = ["/community", "/auth", "/payment", "/emergency", "/reports"].includes(location.pathname);

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/pet-owner" element={<ProtectedRoute><PetOwnerDashboard /></ProtectedRoute>} />
        <Route path="/vet" element={<ProtectedRoute><VetDashboard /></ProtectedRoute>} />
        <Route path="/caretaker" element={<ProtectedRoute><CaretakerDashboard /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/book" element={<ProtectedRoute><BookServicePage /></ProtectedRoute>} />
        <Route path="/community" element={<ProtectedRoute><CommunityChatPage /></ProtectedRoute>} />
        <Route path="/pet-profile" element={<ProtectedRoute><PetProfilePage /></ProtectedRoute>} />
        <Route path="/marketplace" element={<ProtectedRoute><SmartMatchingPage /></ProtectedRoute>} />
        <Route path="/emergency" element={<ProtectedRoute><EmergencyLocatorPage /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><ReportStoragePage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
      {!hideChatbotLauncher && <ChatbotLauncher />}
    </>
  );
}
