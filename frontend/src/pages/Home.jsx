import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from "@react-google-maps/api";
import { useAuth } from "../context/AuthContext";
import { authAPI, bookingAPI } from "../services/api";
import toast from "react-hot-toast";
import BookingModal from "../components/user/BookingModal";
import Navbar from "../components/common/Navbar";

const VEHICLE_TYPES = [
  { id: "BIKE", label: "Bike", icon: "🏍️" },
  { id: "CAR", label: "Car", icon: "🚗" },
  { id: "AUTO", label: "Auto", icon: "🛺" },
  { id: "LORRY", label: "Lorry", icon: "🚛" },
  { id: "TRUCK", label: "Truck", icon: "🚚" },
];

const mapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1a1a2e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2c2c54" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0d1b2a" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
];

export default function Home() {
  const { user } = useAuth();
  const [userLocation, setUserLocation] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState("CAR");
  const [mechanics, setMechanics] = useState([]);
  const [selectedMechanic, setSelectedMechanic] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [map, setMap] = useState(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_KEY,
  });

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setUserLocation({ lat: coords.latitude, lng: coords.longitude }),
      () => setUserLocation({ lat: 13.0827, lng: 80.2707 })
    );
  }, []);

  useEffect(() => {
    authAPI.getMechanics(selectedVehicle).then(({ data }) => setMechanics(data));
  }, [selectedVehicle]);

  const onMapLoad = useCallback((m) => setMap(m), []);

  return (
    <div className="h-screen flex flex-col bg-dark overflow-hidden">
      <Navbar />

      {/* Map */}
      <div className="flex-1 relative">
        {isLoaded && userLocation ? (
          <GoogleMap
            mapContainerStyle={{ width: "100%", height: "100%" }}
            center={userLocation}
            zoom={14}
            options={{ styles: mapStyle, disableDefaultUI: true, zoomControl: true }}
            onLoad={onMapLoad}
          >
            {/* User marker */}
            <Marker position={userLocation}
              icon={{ url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="18" fill="#FF6B00" stroke="white" stroke-width="3"/>
                  <text x="20" y="26" text-anchor="middle" font-size="16">👤</text>
                </svg>`),
                scaledSize: { width: 40, height: 40 }
              }}
            />

            {/* Mechanic markers */}
            {mechanics.map((m) => m.latitude && m.longitude && (
              <Marker key={m.id}
                position={{ lat: m.latitude, lng: m.longitude }}
                onClick={() => setSelectedMechanic(m)}
                icon={{ url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
                  <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
                    <circle cx="22" cy="22" r="20" fill="#1A1A1A" stroke="#FF6B00" stroke-width="3"/>
                    <text x="22" y="28" text-anchor="middle" font-size="18">🔧</text>
                  </svg>`),
                  scaledSize: { width: 44, height: 44 }
                }}
              />
            ))}

            {selectedMechanic && (
              <InfoWindow
                position={{ lat: selectedMechanic.latitude, lng: selectedMechanic.longitude }}
                onCloseClick={() => setSelectedMechanic(null)}
              >
                <div className="bg-dark-card p-3 rounded-xl min-w-[160px]">
                  <p className="font-bold text-sm">{selectedMechanic.name}</p>
                  <p className="text-xs text-gray-400">⭐ {selectedMechanic.rating?.toFixed(1) || "New"}</p>
                  <p className="text-xs text-primary mt-1">{selectedMechanic.vehicleSpecialization}</p>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-dark-card">
            <span className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Vehicle Selector */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
          <div className="glass rounded-2xl p-2 flex gap-2">
            {VEHICLE_TYPES.map((v) => (
              <motion.button key={v.id} whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedVehicle(v.id)}
                className={`flex flex-col items-center px-3 py-2 rounded-xl transition-all ${
                  selectedVehicle === v.id ? "bg-primary text-white" : "text-gray-300 hover:bg-white/10"
                }`}>
                <span className="text-xl">{v.icon}</span>
                <span className="text-xs mt-1 font-medium">{v.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Mechanics count badge */}
        <motion.div
          key={mechanics.length}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute top-24 right-4 glass rounded-xl px-3 py-2 text-sm"
        >
          🔧 {mechanics.length} mechanics nearby
        </motion.div>

        {/* Book Button */}
        <div className="absolute bottom-6 left-0 right-0 px-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowBooking(true)}
            className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-2xl text-lg shadow-2xl shadow-primary/30 flex items-center justify-center gap-3"
          >
            <span className="text-2xl">🚨</span>
            Book Mechanic Now
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {showBooking && (
          <BookingModal
            vehicleType={selectedVehicle}
            userLocation={userLocation}
            onClose={() => setShowBooking(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
