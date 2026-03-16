import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { bookingAPI, paymentAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import toast from "react-hot-toast";

const STATUS_COLORS = {
  PENDING: "bg-yellow-500/20 text-yellow-400",
  ACCEPTED: "bg-blue-500/20 text-blue-400",
  IN_PROGRESS: "bg-orange-500/20 text-orange-400",
  COMPLETED: "bg-green-500/20 text-green-400",
  CANCELLED: "bg-red-500/20 text-red-400",
  REJECTED: "bg-red-500/20 text-red-400",
};

export default function UserDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [tab, setTab] = useState("bookings");
  const navigate = useNavigate();

  useEffect(() => {
    bookingAPI.getUserBookings().then(({ data }) => setBookings(data));
    paymentAPI.getUserPayments().then(({ data }) => setPayments(data));
  }, []);

  const handlePay = async (booking) => {
    try {
      const { data } = await paymentAPI.createOrder({
        bookingId: booking.id,
        userId: user.userId,
        mechanicId: booking.mechanicId,
        amount: booking.finalCost,
      });

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY,
        amount: data.amount * 100,
        currency: "INR",
        name: "RoadRescue",
        description: "Vehicle Service Payment",
        order_id: data.orderId,
        handler: async (response) => {
          await paymentAPI.verify({
            bookingId: booking.id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          toast.success("Payment successful!");
          paymentAPI.getUserPayments().then(({ data }) => setPayments(data));
        },
        theme: { color: "#FF6B00" },
      };
      new window.Razorpay(options).open();
    } catch {
      toast.error("Payment initiation failed");
    }
  };

  return (
    <div className="min-h-screen bg-dark">
      <Navbar />
      <div className="max-w-2xl mx-auto p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold mb-1">My Dashboard</h1>
          <p className="text-gray-400 text-sm mb-6">Welcome, {user?.name}</p>

          {/* Tabs */}
          <div className="flex bg-dark-card rounded-xl p-1 mb-6">
            {["bookings", "payments"].map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                  tab === t ? "bg-primary text-white" : "text-gray-400"
                }`}>
                {t === "bookings" ? "📋 Bookings" : "💳 Payments"}
              </button>
            ))}
          </div>

          {tab === "bookings" && (
            <div className="space-y-3">
              {bookings.length === 0 && (
                <div className="text-center py-12 text-gray-500">No bookings yet</div>
              )}
              {bookings.map((b) => (
                <motion.div key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="card space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{b.vehicleType} — {b.problemCategory}</p>
                      <p className="text-gray-400 text-xs mt-1">{new Date(b.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[b.status]}`}>
                      {b.status}
                    </span>
                  </div>
                  {b.problemDescription && (
                    <p className="text-gray-400 text-sm">{b.problemDescription}</p>
                  )}
                  <div className="flex gap-2">
                    {(b.status === "ACCEPTED" || b.status === "IN_PROGRESS") && (
                      <button onClick={() => navigate(`/tracking/${b.id}`)}
                        className="flex-1 py-2 bg-primary/10 text-primary rounded-xl text-sm font-medium">
                        Track Mechanic
                      </button>
                    )}
                    {b.status === "COMPLETED" && !b.paymentDone && (
                      <button onClick={() => handlePay(b)}
                        className="flex-1 py-2 bg-green-500/10 text-green-400 rounded-xl text-sm font-medium">
                        Pay ₹{b.finalCost}
                      </button>
                    )}
                    {b.status === "PENDING" && (
                      <button onClick={() => bookingAPI.cancel(b.id, "User cancelled").then(() =>
                        bookingAPI.getUserBookings().then(({ data }) => setBookings(data)))}
                        className="flex-1 py-2 bg-red-500/10 text-red-400 rounded-xl text-sm font-medium">
                        Cancel
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {tab === "payments" && (
            <div className="space-y-3">
              {payments.length === 0 && (
                <div className="text-center py-12 text-gray-500">No payments yet</div>
              )}
              {payments.map((p) => (
                <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">₹{p.amount}</p>
                      <p className="text-gray-400 text-xs mt-1">{new Date(p.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      p.status === "SUCCESS" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                    }`}>
                      {p.status}
                    </span>
                  </div>
                  {p.razorpayPaymentId && (
                    <p className="text-gray-500 text-xs mt-2">ID: {p.razorpayPaymentId}</p>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
