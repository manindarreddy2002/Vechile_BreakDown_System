import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { FiHome, FiList, FiLogOut, FiBell } from "react-icons/fi";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-dark-card border-b border-dark-border px-4 py-3 flex items-center justify-between">
      <Link to={user?.role === "MECHANIC" ? "/mechanic" : "/home"} className="flex items-center gap-2">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-sm">🔧</div>
        <span className="font-bold text-sm">RoadRescue</span>
      </Link>

      <div className="flex items-center gap-3">
        {user?.role === "USER" && (
          <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors">
            <FiList size={18} />
          </Link>
        )}
        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <motion.button whileTap={{ scale: 0.9 }} onClick={handleLogout}
          className="text-gray-400 hover:text-red-400 transition-colors">
          <FiLogOut size={18} />
        </motion.button>
      </div>
    </nav>
  );
}
