// [Member 3] Dedicated service layer for AdminController endpoints
import api from "./api";

export const adminApi = {
  getStats: () => api.get("/admin/stats"),
  getProperties: () => api.get("/admin/properties"),
  getPropertyById: (id) => api.get(`/admin/properties/${id}`),
  createProperty: (formData) => api.post("/admin/properties", formData),
  updateProperty: (id, formData) => api.put(`/admin/properties/${id}`, formData),
  updatePropertyStatus: (id, status) =>
    api.patch(`/admin/properties/${id}/status`, { status }),
  deleteProperty: (id) => api.delete(`/admin/properties/${id}`),
  getAppointments: () => api.get("/admin/appointments"),
  updateAppointmentStatus: (id, status) =>
    api.patch(`/admin/appointments/${id}/status`, { status }),
    getInsights: (sortBy) => api.get("/admin/insights", { params: { sortBy } }),
};