import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { bookingAPI, authAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useWebSocket } from "../hooks/useWebSocket";
import Navbar from "../components/common/Navbar";
import toast from "react-hot-toast";
import { FiNavigation, FiCheck, FiX } from "react-icons/fi";

const STATUS_COLORS = {
  PENDING: "bg-yellow-500/20 text-yellow-400",
  ACCEPTED: "bg-blue-500/20 text-blue-400",
  IN_PROGRESS: "bg-orange-500/20 text-orange-400",
  COMPLETED: "bg-green-500/20 text-green-400",
};

export default function MechanicDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [pending, setPending] = useState([]);
  const [tab, setTab] = useState("requests");
  const [available, setAvailable] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
    // Share mechanic location every 10s
    const interval = setInterval(shareLocation, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    bookingAPI.getPending().then(({ data }) => setPending(data));
    bookingAPI.getMechanicBookings().then(({ data }) => setBookings(data));
  };

  const shareLocation = () => {
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      authAPI.updateLocation(user.userId, coords.latitude, coords.longitude);
    });
  };

  // Listen for new booking requests
  useWebSocket(
    `${process.env.REACT_APP_API_URL?.replace("8080", "8083")}/ws/tracking`,
    `/topic/new-booking`,
    () => {
      loadData();
      toast("New service request!", { icon: "🔔" });
    }
  );

  const handleAccept = async (bookingId) => {
    try {
      await bookingAPI.accept(bookingId);
      toast.success("Booking accepted!");
      loadData();
      navigate(`/mechanic/tracking/${bookingId}`);
    } catch {
      toast.error("Failed to accept");
    }
  };

  const handleReject = async (bookingId) => {
    await bookingAPI.reject(bookingId, "Mechanic unavailable");
    loadData();
  };

  const handleComplete = async (bookingId) => {
    const cost = prompt("Enter final service cost (₹):");
    if (!cost) return;
    await bookingAPI.complete(bookingId, parseFloat(cost));
    toast.success("Job marked complete!");
    loadData();
  };

  const toggleAvailability = async () => {
    const next = !available;
    setAvailable(next);
    await authAPI.updateAvailability(user.userId, next);
    toast.success(next ? "You are now available" : "You are now offline");
  };

  return (
    <div className="min-h-screen bg-dark">
      <Navbar />
      <div className="max-w-2xl mx-auto p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Mechanic Dashboard</h1>
              <p className="text-gray-400 text-sm">{user?.name} · {user?.vehicleSpecialization}</p>
            </div>
            <motion.button whileTap={{ scale: 0.9 }} onClick={toggleAvailability}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                available ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
              }`}>
              {available ? "● Online" : "● Offline"}
            </motion.button>
          </div>

          {/* Tabs */}
          <div className="flex bg-dark-card rounded-xl p-1 mb-6">
            {[
              { id: "requests", label: `🔔 Requests (${pending.length})` },
              { id: "jobs", label: "📋 My Jobs" },
            ].map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  tab === t.id ? "bg-primary text-white" : "text-gray-400"
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          {tab === "requests" && (
            <div className="space-y-3">
              {pending.length === 0 && (
                <div className="text-center py-12 text-gray-500">No pending requests</div>
              )}
              <AnimatePresence>
                {pending.map((b) => (
                  <motion.div key={b.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="card border-l-4 border-l-primary space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold">{b.vehicleType} — {b.problemCategory}</p>
                        <p className="text-gray-400 text-xs mt-1">{b.userAddress || "Location shared"}</p>
                      </div>
                      <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full">NEW</span>
                    </div>
                    {b.problemDescription && (
                      <p className="text-gray-400 text-sm">{b.problemDescription}</p>
                    )}
                    {b.imageUrls?.length > 0 && (
                      <div className="flex gap-2">
                        {b.imageUrls.map((url, i) => (
                          <img key={i} src={url} alt="" className="w-14 h-14 rounded-lg object-cover" />
                        ))}
                      </div>
                    )}
                    <div className="flex gap-3">
                      <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleAccept(b.id)}
                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary rounded-xl text-sm font-medium">
                        <FiCheck /> Accept
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleReject(b.id)}
                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-500/10 text-red-400 rounded-xl text-sm font-medium">
                        <FiX /> Reject
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {tab === "jobs" && (
            <div className="space-y-3">
              {bookings.length === 0 && (
                <div className="text-center py-12 text-gray-500">No jobs yet</div>
              )}
              {bookings.map((b) => (
                <motion.div key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{b.vehicleType} — {b.problemCategory}</p>
                      <p className="text-gray-400 text-xs mt-1">{new Date(b.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[b.status]}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {(b.status === "ACCEPTED" || b.status === "IN_PROGRESS") && (
                      <>
                        <button onClick={() => navigate(`/mechanic/tracking/${b.id}`)}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-500/10 text-blue-400 rounded-xl text-sm">
                          <FiNavigation /> Navigate
                        </button>
                        <button onClick={() => handleComplete(b.id)}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-green-500/10 text-green-400 rounded-xl text-sm">
                          <FiCheck /> Complete
                        </button>
                      </>
                    )}
                    {b.finalCost && (
                      <div className="flex-1 text-center py-2 text-primary font-semibold text-sm">
                        Earned: ₹{b.finalCost}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
