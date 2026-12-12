import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
const LandingPage = lazy(() => import("./pages/LandingPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const PetOwnerDashboard = lazy(() => import("./pages/PetOwnerDashboard"));
const VetDashboard = lazy(() => import("./pages/VetDashboard"));
const CaretakerDashboard = lazy(() => import("./pages/CaretakerDashboard"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const BookServicePage = lazy(() => import("./pages/BookServicePage"));
const CommunityChatPage = lazy(() => import("./pages/CommunityChatPage"));
const PetProfilePage = lazy(() => import("./pages/PetProfilePage"));
const SmartMatchingPage = lazy(() => import("./pages/SmartMatchingPage"));
const EmergencyLocatorPage = lazy(() => import("./pages/EmergencyLocatorPage"));
const PaymentPage = lazy(() => import("./pages/PaymentPage"));
const MyBookingsPage = lazy(() => import("./pages/MyBookingsPage"));
const ReportStoragePage = lazy(() => import("./pages/ReportStoragePage"));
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
      <Suspense fallback={<div className="p-8 text-center text-slate-600">Loading...</div>}>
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
      </Suspense>
      {!hideChatbotLauncher && <ChatbotLauncher />}
    </>
  );
}
