import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import UserDashboard from "./pages/UserDashboard";
import MechanicDashboard from "./pages/MechanicDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TrackingPage from "./pages/TrackingPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-center" toastOptions={{
          style: { background: "#1A1A1A", color: "#fff", border: "1px solid #2A2A2A" }
        }} />
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/home" element={
            <ProtectedRoute roles={["USER"]}><Home /></ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute roles={["USER"]}><UserDashboard /></ProtectedRoute>
          } />
          <Route path="/tracking/:bookingId" element={
            <ProtectedRoute roles={["USER"]}><TrackingPage /></ProtectedRoute>
          } />
          <Route path="/mechanic" element={
            <ProtectedRoute roles={["MECHANIC"]}><MechanicDashboard /></ProtectedRoute>
          } />
          <Route path="/mechanic/tracking/:bookingId" element={
            <ProtectedRoute roles={["MECHANIC"]}><TrackingPage /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute roles={["ADMIN"]}><AdminDashboard /></ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
