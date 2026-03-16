import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer } from "@react-google-maps/api";
import { bookingAPI, chatAPI } from "../../services/api";
import { useWebSocket } from "../../hooks/useWebSocket";
import { useAuth } from "../../context/AuthContext";
import { FiSend, FiPhone, FiMessageCircle, FiX } from "react-icons/fi";

const mapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1a1a2e" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2c2c54" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0d1b2a" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
];

export default function TrackingPage() {
  const { bookingId } = useParams();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [mechanicLocation, setMechanicLocation] = useState(null);
  const [directions, setDirections] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [msgInput, setMsgInput] = useState("");
  const chatEndRef = useRef(null);

  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_KEY });

  useEffect(() => {
    bookingAPI.getById(bookingId).then(({ data }) => setBooking(data));
    chatAPI.getMessages(bookingId).then(({ data }) => setMessages(data));
  }, [bookingId]);

  // Live tracking WebSocket
  const { send: sendTracking } = useWebSocket(
    `${process.env.REACT_APP_API_URL?.replace("8080", "8083")}/ws/tracking`,
    `/topic/tracking/${bookingId}`,
    (update) => {
      setMechanicLocation({ lat: update.latitude, lng: update.longitude });
      if (booking) {
        setBooking((b) => ({ ...b, distanceKm: update.distanceKm, estimatedMinutes: update.estimatedMinutes }));
      }
    }
  );

  // Chat WebSocket
  const { send: sendChat } = useWebSocket(
    `${process.env.REACT_APP_API_URL?.replace("8080", "8084")}/ws/chat`,
    `/topic/chat/${bookingId}`,
    (msg) => setMessages((prev) => [...prev, msg])
  );

  useEffect(() => {
    if (mechanicLocation && booking?.userLatitude && isLoaded) {
      const directionsService = new window.google.maps.DirectionsService();
      directionsService.route({
        origin: mechanicLocation,
        destination: { lat: booking.userLatitude, lng: booking.userLongitude },
        travelMode: window.google.maps.TravelMode.DRIVING,
      }, (result, status) => {
        if (status === "OK") setDirections(result);
      });
    }
  }, [mechanicLocation, booking, isLoaded]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!msgInput.trim()) return;
    const msg = {
      bookingId,
      senderId: user.userId,
      senderName: user.name,
      senderRole: user.role,
      content: msgInput,
      type: "TEXT",
    };
    sendChat("/app/chat.send", msg);
    setMsgInput("");
  };

  const statusColors = {
    PENDING: "text-yellow-400",
    ACCEPTED: "text-blue-400",
    IN_PROGRESS: "text-primary",
    COMPLETED: "text-green-400",
    CANCELLED: "text-red-400",
  };

  return (
    <div className="h-screen flex flex-col bg-dark">
      {/* Map */}
      <div className="flex-1 relative">
        {isLoaded && booking ? (
          <GoogleMap
            mapContainerStyle={{ width: "100%", height: "100%" }}
            center={mechanicLocation || { lat: booking.userLatitude, lng: booking.userLongitude }}
            zoom={14}
            options={{ styles: mapStyle, disableDefaultUI: true }}
          >
            <Marker position={{ lat: booking.userLatitude, lng: booking.userLongitude }}
              icon={{ url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
                `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><circle cx="20" cy="20" r="18" fill="#FF6B00" stroke="white" stroke-width="3"/><text x="20" y="26" text-anchor="middle" font-size="16">👤</text></svg>`
              ), scaledSize: { width: 40, height: 40 } }}
            />
            {mechanicLocation && (
              <Marker position={mechanicLocation}
                icon={{ url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
                  `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><circle cx="22" cy="22" r="20" fill="#1A1A1A" stroke="#FF6B00" stroke-width="3"/><text x="22" y="28" text-anchor="middle" font-size="18">🔧</text></svg>`
                ), scaledSize: { width: 44, height: 44 } }}
              />
            )}
            {directions && <DirectionsRenderer directions={directions}
              options={{ suppressMarkers: true, polylineOptions: { strokeColor: "#FF6B00", strokeWeight: 4 } }} />}
          </GoogleMap>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-dark-card">
            <span className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Bottom Panel */}
      <motion.div initial={{ y: 100 }} animate={{ y: 0 }}
        className="bg-dark-card rounded-t-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-semibold ${statusColors[booking?.status] || "text-gray-400"}`}>
              ● {booking?.status || "Loading..."}
            </p>
            <p className="text-lg font-bold mt-1">
              {booking?.status === "PENDING" ? "Finding mechanic..." :
               booking?.status === "ACCEPTED" ? "Mechanic is on the way" :
               booking?.status === "IN_PROGRESS" ? "Service in progress" :
               booking?.status === "COMPLETED" ? "Service completed!" : booking?.status}
            </p>
          </div>
          {booking?.distanceKm && (
            <div className="text-right">
              <p className="text-primary font-bold">{booking.distanceKm?.toFixed(1)} km</p>
              <p className="text-gray-400 text-sm">{booking.estimatedMinutes} min away</p>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <motion.button whileTap={{ scale: 0.95 }}
            onClick={() => setShowChat(!showChat)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-dark border border-dark-border text-sm font-medium">
            <FiMessageCircle className="text-primary" /> Chat
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-dark border border-dark-border text-sm font-medium">
            <FiPhone className="text-green-400" /> Call
          </motion.button>
        </div>
      </motion.div>

      {/* Chat Panel */}
      {showChat && (
        <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
          className="fixed inset-0 bg-dark-card z-50 flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-dark-border">
            <h3 className="font-bold">Chat with Mechanic</h3>
            <button onClick={() => setShowChat(false)}><FiX /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.senderId === user.userId ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                  m.senderId === user.userId ? "bg-primary text-white" : "bg-dark border border-dark-border"
                }`}>
                  {m.imageUrl && <img src={m.imageUrl} alt="" className="rounded-lg mb-1 max-w-full" />}
                  <p>{m.content}</p>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <div className="p-4 border-t border-dark-border flex gap-3">
            <input className="input-field flex-1" placeholder="Type a message..."
              value={msgInput} onChange={(e) => setMsgInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()} />
            <motion.button whileTap={{ scale: 0.9 }} onClick={sendMessage}
              className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
              <FiSend />
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
