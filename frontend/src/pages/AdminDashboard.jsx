import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { adminAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { FiTrash2, FiPlus, FiUsers, FiTool, FiCreditCard, FiList } from "react-icons/fi";

const TABS = [
  { id: "mechanics", label: "Mechanics", icon: FiTool },
  { id: "bookings", label: "Bookings", icon: FiList },
  { id: "payments", label: "Payments", icon: FiCreditCard },
];

const VEHICLE_TYPES = ["ALL", "BIKE", "CAR", "AUTO", "LORRY", "TRUCK"];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState("mechanics");
  const [mechanics, setMechanics] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [filterVehicle, setFilterVehicle] = useState("ALL");
  const [showAdd, setShowAdd] = useState(false);
  const [newMechanic, setNewMechanic] = useState({
    name: "", email: "", password: "mechanic123", phone: "",
    role: "MECHANIC", vehicleSpecialization: "CAR", address: ""
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = () => {
    adminAPI.getMechanics().then(({ data }) => setMechanics(data));
    adminAPI.getAllBookings().then(({ data }) => setBookings(data));
    adminAPI.getAllPayments().then(({ data }) => setPayments(data));
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this mechanic?")) return;
    await adminAPI.deleteMechanic(id);
    toast.success("Mechanic removed");
    loadAll();
  };

  const handleAddMechanic = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.addMechanic(newMechanic);
      toast.success("Mechanic added!");
      setShowAdd(false);
      loadAll();
    } catch {
      toast.error("Failed to add mechanic");
    }
  };

  const filteredMechanics = filterVehicle === "ALL"
    ? mechanics
    : mechanics.filter((m) => m.vehicleSpecialization === filterVehicle);

  const totalRevenue = payments
    .filter((p) => p.status === "SUCCESS")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  return (
    <div className="min-h-screen bg-dark">
      <div className="bg-dark-card border-b border-dark-border px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-lg">🔧</div>
          <div>
            <p className="font-bold">RoadRescue Admin</p>
            <p className="text-xs text-gray-400">{user?.name}</p>
          </div>
        </div>
        <div className="flex gap-4 text-center">
          <div><p className="text-primary font-bold">{mechanics.length}</p><p className="text-xs text-gray-400">Mechanics</p></div>
          <div><p className="text-primary font-bold">{bookings.length}</p><p className="text-xs text-gray-400">Bookings</p></div>
          <div><p className="text-primary font-bold">₹{totalRevenue.toFixed(0)}</p><p className="text-xs text-gray-400">Revenue</p></div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        {/* Tabs */}
        <div className="flex bg-dark-card rounded-xl p-1 mb-6 gap-1">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t.id ? "bg-primary text-white" : "text-gray-400"
              }`}>
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {/* Mechanics Tab */}
        {tab === "mechanics" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-2 overflow-x-auto">
                {VEHICLE_TYPES.map((v) => (
                  <button key={v} onClick={() => setFilterVehicle(v)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                      filterVehicle === v ? "bg-primary text-white" : "bg-dark-card text-gray-400"
                    }`}>
                    {v}
                  </button>
                ))}
              </div>
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowAdd(true)}
                className="flex items-center gap-2 bg-primary px-3 py-2 rounded-xl text-sm font-medium ml-2">
                <FiPlus /> Add
              </motion.button>
            </div>

            <div className="space-y-3">
              {filteredMechanics.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-lg">🔧</div>
                    <div>
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-gray-400">{m.email} · {m.phone}</p>
                      <p className="text-xs text-primary mt-0.5">{m.vehicleSpecialization}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`w-2 h-2 rounded-full ${m.available ? "bg-green-400" : "bg-red-400"}`} />
                    <button onClick={() => handleDelete(m.id)} className="text-red-400 hover:text-red-300">
                      <FiTrash2 />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Add Mechanic Modal */}
            {showAdd && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                  className="bg-dark-card rounded-2xl p-6 w-full max-w-md">
                  <h3 className="font-bold text-lg mb-4">Add Mechanic</h3>
                  <form onSubmit={handleAddMechanic} className="space-y-3">
                    {["name", "email", "phone", "address"].map((f) => (
                      <input key={f} className="input-field" placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                        value={newMechanic[f]} onChange={(e) => setNewMechanic({ ...newMechanic, [f]: e.target.value })} required />
                    ))}
                    <select className="input-field" value={newMechanic.vehicleSpecialization}
                      onChange={(e) => setNewMechanic({ ...newMechanic, vehicleSpecialization: e.target.value })}>
                      {["BIKE", "CAR", "AUTO", "LORRY", "TRUCK", "ALL"].map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                    <div className="flex gap-3">
                      <button type="button" onClick={() => setShowAdd(false)}
                        className="flex-1 py-3 rounded-xl border border-dark-border text-gray-400">Cancel</button>
                      <button type="submit" className="flex-1 btn-primary">Add Mechanic</button>
                    </div>
                  </form>
                </motion.div>
              </motion.div>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {tab === "bookings" && (
          <div className="space-y-3">
            {bookings.map((b) => (
              <motion.div key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{b.vehicleType} — {b.problemCategory}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(b.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    b.status === "COMPLETED" ? "bg-green-500/20 text-green-400" :
                    b.status === "PENDING" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-blue-500/20 text-blue-400"
                  }`}>{b.status}</span>
                </div>
                {b.finalCost && <p className="text-primary text-sm mt-2 font-medium">₹{b.finalCost}</p>}
              </motion.div>
            ))}
          </div>
        )}

        {/* Payments Tab */}
        {tab === "payments" && (
          <div className="space-y-3">
            {payments.map((p) => (
              <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">₹{p.amount}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(p.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    p.status === "SUCCESS" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                  }`}>{p.status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
