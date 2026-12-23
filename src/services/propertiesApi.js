import api from './api';

const BASE_URL = api?.defaults?.baseURL || 'http://localhost:5000/api';

function getAuthHeaders() {
  const token = localStorage.getItem('aqarmap_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchProperties(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== '' && val !== null && val !== undefined) {
      query.append(key, val);
    }
  });

  const res = await fetch(`${BASE_URL}/properties?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to load properties');
  return res.json();
}

export async function fetchPropertyById(id) {
  const res = await fetch(`${BASE_URL}/properties/${id}`);
  if (!res.ok) throw new Error('Property not found');
  return res.json();
}

export async function createAppointment(payload) {
  const res = await fetch(`${BASE_URL}/appointments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to book appointment');
  }
  return res.json();
}

export async function fetchMyAppointments() {
  const res = await fetch(`${BASE_URL}/appointments/my`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load appointments');
  return res.json();
}

export async function cancelAppointment(id) {
  const res = await fetch(`${BASE_URL}/appointments/${id}/cancel`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to cancel appointment');
}

export async function addReview(payload) {
  const res = await fetch(`${BASE_URL}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to submit review');
  }
  return res.json();
}
