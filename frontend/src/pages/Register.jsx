import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { FiUser, FiMail, FiLock, FiPhone } from "react-icons/fi";

const VEHICLE_TYPES = ["BIKE", "CAR", "AUTO", "LORRY", "TRUCK", "ALL"];
const VEHICLE_ICONS = { BIKE: "🏍️", CAR: "🚗", AUTO: "🛺", LORRY: "🚛", TRUCK: "🚚", ALL: "🔧" };

export default function Register() {
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", role: "USER",
    vehicleSpecialization: "CAR", address: ""
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await register(form);
      toast.success("Account created!");
      if (data.role === "MECHANIC") navigate("/mechanic");
      else navigate("/home");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">🔧</span>
          </div>
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-gray-400 text-sm mt-1">Join RoadRescue today</p>
        </div>

        <div className="card space-y-4">
          {/* Role Toggle */}
          <div className="flex bg-dark rounded-xl p-1 gap-1">
            {["USER", "MECHANIC"].map((r) => (
              <button key={r} onClick={() => setForm({ ...form, role: r })}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${form.role === r ? "bg-primary text-white" : "text-gray-400"}`}>
                {r === "USER" ? "👤 User" : "🔧 Mechanic"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="relative">
              <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input-field pl-11" placeholder="Full Name"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input-field pl-11" type="email" placeholder="Email"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="relative">
              <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input-field pl-11" placeholder="Phone"
                value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input-field pl-11" type="password" placeholder="Password (min 6)"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
            </div>

            <AnimatePresence>
              {form.role === "MECHANIC" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }} className="space-y-3">
                  <p className="text-sm text-gray-400 font-medium">Vehicle Specialization</p>
                  <div className="grid grid-cols-3 gap-2">
                    {VEHICLE_TYPES.map((v) => (
                      <button key={v} type="button"
                        onClick={() => setForm({ ...form, vehicleSpecialization: v })}
                        className={`py-2 rounded-xl text-xs font-medium flex flex-col items-center gap-1 border transition-all ${
                          form.vehicleSpecialization === v
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-dark-border text-gray-400"
                        }`}>
                        <span className="text-lg">{VEHICLE_ICONS[v]}</span>
                        {v}
                      </button>
                    ))}
                  </div>
                  <input className="input-field" placeholder="Shop Address"
                    value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button whileTap={{ scale: 0.97 }} type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center">
              {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Create Account"}
            </motion.button>
          </form>

          <p className="text-center text-gray-400 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
