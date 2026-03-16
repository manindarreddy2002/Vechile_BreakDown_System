import axios from "axios";

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  register: (data) => API.post("/api/auth/register", data),
  login: (data) => API.post("/api/auth/login", data),
  getUser: (id) => API.get(`/api/auth/user/${id}`),
  getMechanics: (vehicleType) => API.get(`/api/auth/mechanics${vehicleType ? `?vehicleType=${vehicleType}` : ""}`),
  updateLocation: (userId, lat, lng) => API.put(`/api/auth/location/${userId}`, { latitude: lat, longitude: lng }),
  updateAvailability: (userId, available) => API.put(`/api/auth/availability/${userId}`, { available }),
};

export const bookingAPI = {
  create: (data) => API.post("/api/bookings", data),
  uploadImage: (formData) => API.post("/api/bookings/upload-image", formData),
  accept: (id) => API.put(`/api/bookings/${id}/accept`),
  reject: (id, reason) => API.put(`/api/bookings/${id}/reject`, { reason }),
  start: (id) => API.put(`/api/bookings/${id}/start`),
  complete: (id, finalCost) => API.put(`/api/bookings/${id}/complete`, { finalCost }),
  cancel: (id, reason) => API.put(`/api/bookings/${id}/cancel`, { reason }),
  getById: (id) => API.get(`/api/bookings/${id}`),
  getUserBookings: () => API.get("/api/bookings/user"),
  getMechanicBookings: () => API.get("/api/bookings/mechanic"),
  getPending: () => API.get("/api/bookings/pending"),
  updateEta: (id, distanceKm, estimatedMinutes) => API.put(`/api/bookings/${id}/eta`, { distanceKm, estimatedMinutes }),
};

export const paymentAPI = {
  createOrder: (data) => API.post("/api/payments/create-order", data),
  verify: (data) => API.post("/api/payments/verify", data),
  getUserPayments: () => API.get("/api/payments/user"),
  getMechanicPayments: () => API.get("/api/payments/mechanic"),
};

export const chatAPI = {
  getMessages: (bookingId) => API.get(`/api/chat/${bookingId}`),
  send: (data) => API.post("/api/chat/send", data),
};

export const notificationAPI = {
  getAll: (userId) => API.get(`/api/notifications/${userId}`),
  markRead: (id) => API.put(`/api/notifications/${id}/read`),
};

export const adminAPI = {
  getMechanics: (vehicleType) => API.get(`/api/admin/mechanics${vehicleType ? `?vehicleType=${vehicleType}` : ""}`),
  addMechanic: (data) => API.post("/api/admin/mechanics", data),
  deleteMechanic: (id) => API.delete(`/api/admin/mechanics/${id}`),
  getAllBookings: () => API.get("/api/admin/bookings"),
  getAllPayments: () => API.get("/api/admin/payments"),
  updateAvailability: (id, available) => API.put(`/api/admin/mechanics/${id}/availability`, { available }),
};

export default API;
