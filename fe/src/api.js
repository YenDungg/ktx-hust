/**
 * api.js – Tập trung toàn bộ lời gọi API đến backend
 *
 * Cách dùng:
 *   import api from '../api';
 *   const { data } = await api.login('admin01', 'password123');
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// ──────────────────────────────────────────────
// Helper: lấy token từ localStorage
// ──────────────────────────────────────────────
const getToken = () => localStorage.getItem('token');

// ──────────────────────────────────────────────
// Helper: gọi API chung
// ──────────────────────────────────────────────
async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const json = await res.json();

  // Nếu BE trả lỗi (401, 403, 400, 404, 500...)
  if (!json.success && !res.ok) {
    const err = new Error(json.message || 'Lỗi không xác định');
    err.status = res.status;
    throw err;
  }

  return json;
}

// Shorthand helpers
const get  = (path) => request(path, { method: 'GET' });
const post = (path, body) => request(path, { method: 'POST', body });
const put  = (path, body) => request(path, { method: 'PUT', body });
const del  = (path) => request(path, { method: 'DELETE' });

// ══════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════
const auth = {
  login: (username, password) => post('/auth/login', { username, password }),
  register: (data) => post('/auth/register', data),
  forgotPassword: (email) => post('/auth/forgot-password', { email }),
  verifyOtp: (email, otp) => post('/auth/verify-otp', { email, otp }),
  resetPassword: (email, otp, newPassword) => post('/auth/reset-password', { email, otp, newPassword }),
  changePassword: (currentPassword, newPassword) => post('/auth/change-password', { currentPassword, newPassword }),
};

// ══════════════════════════════════════════════
// USERS (profile cá nhân)
// ══════════════════════════════════════════════
const users = {
  getMe: () => get('/users/me'),
  updateMe: (data) => put('/users/me', data),
};

// ══════════════════════════════════════════════
// STUDENTS
// ══════════════════════════════════════════════
const students = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/students?${qs}`);
  },
  getById: (id) => get(`/students/${id}`),
  create: (data) => post('/students', data),
  update: (id, data) => put(`/students/${id}`, data),
  getMyProfile: () => get('/students/me/profile'),
  updateMyProfile: (data) => put('/students/me/profile', data),
};

// ══════════════════════════════════════════════
// BUILDINGS & ROOMS
// ══════════════════════════════════════════════
const rooms = {
  getBuildings: () => get('/rooms/buildings'),
  createBuilding: (data) => post('/rooms/buildings', data),
  getAvailable: (gender) => get(`/rooms/available${gender ? `?gender=${gender}` : ''}`),
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/rooms?${qs}`);
  },
  getById: (id) => get(`/rooms/${id}`),
  create: (data) => post('/rooms', data),
  update: (id, data) => put(`/rooms/${id}`, data),
};

// ══════════════════════════════════════════════
// PERIODS (Kỳ đăng ký)
// ══════════════════════════════════════════════
const periods = {
  getAll: () => get('/periods'),
  getActive: () => get('/periods/active'),
  getById: (id) => get(`/periods/${id}`),
  create: (data) => post('/periods', data),
  update: (id, data) => put(`/periods/${id}`, data),
};

// ══════════════════════════════════════════════
// WAITLISTS (Đơn đăng ký)
// ══════════════════════════════════════════════
const waitlists = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/waitlists?${qs}`);
  },
  getMy: () => get('/waitlists/my'),
  getById: (id) => get(`/waitlists/${id}`),
  registerRoom: (data) => post('/waitlists/register-room', data),
  changeRoom: (data) => post('/waitlists/change-room', data),
  leaveRoom: (data) => post('/waitlists/leave-room', data),
  extend: (data) => post('/waitlists/extend', data),
  approve: (id, note) => put(`/waitlists/${id}/approve`, { note }),
  bulkApprove: (ids, note) => put('/waitlists/bulk-approve', { ids, note }),
  reject: (id, note) => put(`/waitlists/${id}/reject`, { note }),
  cancel: (id) => del(`/waitlists/${id}`),
};

// ══════════════════════════════════════════════
// CONTRACTS (Hợp đồng)
// ══════════════════════════════════════════════
const contracts = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/contracts?${qs}`);
  },
  getMy: () => get('/contracts/my'),
  getById: (id) => get(`/contracts/${id}`),
};

// ══════════════════════════════════════════════
// BILLS (Hóa đơn)
// ══════════════════════════════════════════════
const bills = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/bills?${qs}`);
  },
  getMy: () => get('/bills/my'),
  getById: (id) => get(`/bills/${id}`),
  createUtility: (data) => post('/bills/utility', data),
  update: (id, data) => put(`/bills/${id}`, data),
  pay: (id, payment_method) => put(`/bills/${id}/pay`, { payment_method }),
};

// ══════════════════════════════════════════════
// INCIDENTS (Sự cố)
// ══════════════════════════════════════════════
const incidents = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/incidents?${qs}`);
  },
  getMy: () => get('/incidents/my'),
  getById: (id) => get(`/incidents/${id}`),
  create: (data) => post('/incidents', data),
  updateStatus: (id, data) => put(`/incidents/${id}/status`, data),
};

// ══════════════════════════════════════════════
// ASSETS (Tài sản)
// ══════════════════════════════════════════════
const assets = {
  // Loại vật tư
  getAllTypes:  (search, scope) => {
    const q = new URLSearchParams();
    if (search) q.set('search', search);
    if (scope)  q.set('scope', scope);
    return get(`/assets/types${q.toString() ? '?' + q : ''}`);
  },
  createType:        (data)          => post('/assets/types', data),
  updateType:        (id, data)      => put(`/assets/types/${id}`, data),
  deleteType:        (id)            => del(`/assets/types/${id}`),
  // Đồ chung phòng
  getRoomAssets:     (roomId)        => get(`/assets/rooms/${roomId}`),
  assignAsset:       (roomId, data)  => post(`/assets/rooms/${roomId}`, data),
  updateRoomAsset:   (assetId, data) => put(`/assets/room-assets/${assetId}`, data),
  deleteRoomAsset:   (assetId)       => del(`/assets/room-assets/${assetId}`),
  // Đồ cá nhân
  getStudentPersonalAssets: (studentId)              => get(`/assets/personal/student/${studentId}`),
  getRoomPersonalAssets:    (roomId)                 => get(`/assets/personal/room/${roomId}`),
  getRoomPersonalInventory: (roomId)                 => get(`/assets/personal/room/${roomId}/inventory`),
  allocatePersonalUnits:    (roomId, data)           => post(`/assets/personal/room/${roomId}/allocate`, data),
  getPersonalUnitHistory:   (unitId)                 => get(`/assets/personal/units/${unitId}/history`),
  assignPersonalUnit:       (unitId, data)           => post(`/assets/personal/units/${unitId}/assign`, data),
  repairPersonalUnit:       (unitId, data = {})      => put(`/assets/personal/units/${unitId}/repair`, data),
  retirePersonalUnit:       (unitId, data = {})      => put(`/assets/personal/units/${unitId}/retire`, data),
  updatePersonalAsset:      (id, data)               => put(`/assets/personal/${id}`, data),
  returnPersonalAsset:      (id, data = {})          => put(`/assets/personal/${id}/return`, data),
};


// ══════════════════════════════════════════════
// CHAT
// ══════════════════════════════════════════════
const chat = {
  getMyChannels: () => get('/chat/channels'),
  getMessages: (channelId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/chat/channels/${channelId}/messages?${qs}`);
  },
  sendMessage: (channelId, data) => post(`/chat/channels/${channelId}/messages`, data),
  createChannel: (data) => post('/chat/channels', data),
  deleteChannel: (id) => del(`/chat/channels/${id}`),
  deleteMessage: (msgId) => del(`/chat/messages/${msgId}`),
  reportMessage: (msgId, reason) => post(`/chat/messages/${msgId}/report`, { reason }),
  getReports: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/chat/reports?${qs}`);
  },
  resolveReport: (id) => put(`/chat/reports/${id}/resolve`, {}),
};

// ══════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════
const notifications = {
  getMy: () => get('/notifications'),
  read: (id) => put(`/notifications/${id}/read`, {}),
  readAll: () => put('/notifications/read-all', {}),
};

// ══════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════
const dashboard = {
  getStats: () => get('/dashboard/stats'),
};

// ──────────────────────────────────────────────
// Lưu thông tin user vào localStorage sau login
// ──────────────────────────────────────────────
export const saveAuth = (data) => {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  localStorage.setItem('role', data.user?.user_type === 'student' ? 'student' : 'admin');
};

export const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('role');
};

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

// ─── Thẻ nội trú ────────────────────────────────────────────────────────────
const cards = {
  getMyCard:       () => get('/cards/my'),
  getMyRequests:   () => get('/cards/my/requests'),
  requestReissue:  (body) => post('/cards/request', body),
  getAllRequests:   (status) => get(`/cards/requests${status ? `?status=${status}` : ''}`),
  approveRequest:  (id, body) => put(`/cards/requests/${id}/approve`, body),
  rejectRequest:   (id, body) => put(`/cards/requests/${id}/reject`, body),
  issueCard:       (id) => put(`/cards/requests/${id}/issue`, {}),
};

// ─── Gửi xe ─────────────────────────────────────────────────────────────────
const parking = {
  getMyParking: () => get('/parking/my'),
  register:     (body) => post('/parking/register', body),
  extend:       (id, body) => put(`/parking/${id}/extend`, body),
  cancel:       (id) => del(`/parking/${id}`),
  getAll:       (status) => get(`/parking${status ? `?status=${status}` : ''}`),
  approve:      (id, body) => put(`/parking/${id}/approve`, body),
  reject:       (id, body) => put(`/parking/${id}/reject`, body),
  getLogs:      (parking_id) => get(`/parking/logs${parking_id ? `?parking_id=${parking_id}` : ''}`),
  logAction:    (id, body) => post(`/parking/${id}/log`, body),
};

// ─── Siêu thị KTX ────────────────────────────────────────────────────────────
const marketplace = {
  getAll:         (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    return get(`/marketplace${q.toString() ? `?${q}` : ''}`);
  },
  getMyItems:     () => get('/marketplace/my'),
  getItemDetail:  (id) => get(`/marketplace/${id}/detail`),
  create:         (body) => post('/marketplace', body),
  updateItem:     (id, body) => put(`/marketplace/${id}`, body),
  deleteItem:     (id) => del(`/marketplace/${id}`),
  expressInterest:(id, body) => post(`/marketplace/${id}/interest`, body),
  getInterests:   (id) => get(`/marketplace/${id}/interests`),
  confirmSale:    (id, body) => put(`/marketplace/${id}/confirm-sale`, body),
  // Admin
  getAllAdmin:     (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    return get(`/marketplace/admin${q.toString() ? `?${q}` : ''}`);
  },
  approve:        (id) => put(`/marketplace/${id}/approve`, {}),
  reject:         (id, body) => put(`/marketplace/${id}/reject`, body),
  hide:           (id) => put(`/marketplace/${id}/hide`, {}),
};

export default { auth, users, students, rooms, periods, waitlists, contracts, bills, incidents, assets, chat, dashboard, notifications, cards, parking, marketplace };
