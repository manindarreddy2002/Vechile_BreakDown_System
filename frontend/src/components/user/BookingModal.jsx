import { useState } from "react";
import { motion } from "framer-motion";
import { bookingAPI } from "../../services/api";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { FiX, FiUpload } from "react-icons/fi";

const PROBLEMS = [
  { id: "ENGINE", label: "Engine Problem", icon: "⚙️" },
  { id: "TIRE", label: "Tire Puncture", icon: "🔄" },
  { id: "BATTERY", label: "Battery Failure", icon: "🔋" },
  { id: "BRAKE", label: "Brake Issue", icon: "🛑" },
  { id: "FUEL", label: "Fuel Problem", icon: "⛽" },
  { id: "OTHER", label: "Other Issue", icon: "🔧" },
];

export default function BookingModal({ vehicleType, userLocation, onClose }) {
  const [step, setStep] = useState(1);
  const [problem, setProblem] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    setUploading(true);
    try {
      const urls = await Promise.all(files.map(async (file) => {
        const fd = new FormData();
        fd.append("file", file);
        const { data } = await bookingAPI.uploadImage(fd);
        return data.url;
      }));
      setImages((prev) => [...prev, ...urls]);
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleBook = async () => {
    if (!problem) return toast.error("Select a problem type");
    setLoading(true);
    try {
      const { data } = await bookingAPI.create({
        vehicleType,
        problemCategory: problem,
        problemDescription: description,
        imageUrls: images,
        userLatitude: userLocation?.lat,
        userLongitude: userLocation?.lng,
      });
      toast.success("Booking created! Finding mechanics...");
      onClose();
      navigate(`/tracking/${data.id}`);
    } catch {
      toast.error("Booking failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25 }}
        className="w-full bg-dark-card rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Request Mechanic</h2>
          <button onClick={onClose} className="w-8 h-8 bg-dark rounded-full flex items-center justify-center">
            <FiX />
          </button>
        </div>

        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <p className="text-gray-400 text-sm mb-4">What's the problem with your vehicle?</p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {PROBLEMS.map((p) => (
                <motion.button key={p.id} whileTap={{ scale: 0.95 }}
                  onClick={() => setProblem(p.id)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    problem === p.id ? "border-primary bg-primary/10" : "border-dark-border"
                  }`}>
                  <span className="text-2xl">{p.icon}</span>
                  <p className="text-sm font-medium mt-2">{p.label}</p>
                </motion.button>
              ))}
            </div>
            <motion.button whileTap={{ scale: 0.97 }}
              onClick={() => problem && setStep(2)}
              className="btn-primary w-full">
              Next →
            </motion.button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <textarea
              className="input-field resize-none h-28"
              placeholder="Describe the problem in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <div>
              <label className="flex items-center gap-2 cursor-pointer border border-dashed border-dark-border rounded-xl p-4 hover:border-primary transition-colors">
                <FiUpload className="text-primary text-xl" />
                <span className="text-gray-400 text-sm">
                  {uploading ? "Uploading..." : "Upload vehicle photos (optional)"}
                </span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
              {images.length > 0 && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  {images.map((url, i) => (
                    <img key={i} src={url} alt="" className="w-16 h-16 rounded-lg object-cover" />
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl border border-dark-border text-gray-400">
                ← Back
              </button>
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleBook} disabled={loading}
                className="flex-1 btn-primary flex items-center justify-center">
                {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "🚨 Book Now"}
              </motion.button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
