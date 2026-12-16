export const API_BASE_URL = (import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000" : "https://home-hero-server-kappa.vercel.app")).replace(/\/+$/, "");

// API Endpoints
export const API_ENDPOINTS = {
  contact: API_BASE_URL + "/contact",
  // Services
  services: `${API_BASE_URL}/services`,
  latestServices: `${API_BASE_URL}/latest-services`,
  serviceById: (id) => `${API_BASE_URL}/services/${id}`,
  servicesByUser: (email) => `${API_BASE_URL}/services/user/${encodeURIComponent(email)}`,

  // Bookings
  bookings: `${API_BASE_URL}/bookings`,

  // Users
  users: `${API_BASE_URL}/users`,
  userRole: (email) =>
    `${API_BASE_URL}/users/role/${encodeURIComponent(email)}`,
  allUsers: `${API_BASE_URL}/all-users`,

  // Stats
  providerStats: (email) => `${API_BASE_URL}/provider-stats/${encodeURIComponent(email)}`,
  adminStats: `${API_BASE_URL}/admin-stats`,
  userStats: (email) => `${API_BASE_URL}/user-stats/${encodeURIComponent(email)}`,

  // Reviews
  addReview: (serviceId) => `${API_BASE_URL}/services/${serviceId}/review`,
};

export default API_ENDPOINTS;
