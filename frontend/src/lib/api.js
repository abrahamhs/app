import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const apiClient = axios.create({ baseURL: API });

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('mlvpn_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authApi = {
  register: (data) => apiClient.post('/auth/register', data).then(r => r.data),
  login: (data) => apiClient.post('/auth/login', data).then(r => r.data),
  me: () => apiClient.get('/auth/me').then(r => r.data),
  updateProfile: (data) => apiClient.put('/auth/profile', data).then(r => r.data),
  changePassword: (data) => apiClient.post('/auth/change-password', data).then(r => r.data),
};

export const plansApi = {
  list: () => apiClient.get('/plans').then(r => r.data),
};

export const subsApi = {
  purchase: (plan_id) => apiClient.post('/subscriptions/purchase', { plan_id }).then(r => r.data),
  mine: () => apiClient.get('/subscriptions').then(r => r.data),
  active: () => apiClient.get('/subscriptions/active').then(r => r.data),
};

export const pinesApi = {
  get: (pin) => apiClient.get(`/pines/${encodeURIComponent(pin)}`).then(r => r.data),
  sesiones: (pin) => apiClient.get(`/pines/${encodeURIComponent(pin)}/sesiones`).then(r => r.data),
};

export const contactApi = {
  getCaptcha: () => apiClient.get('/contact/captcha').then(r => r.data),
  submit: (data) => apiClient.post('/contact', data).then(r => r.data),
};

export const adminApi = {
  pines: () => apiClient.get('/admin/pines').then(r => r.data),
  generarPines: (plan_id, count) => apiClient.post('/admin/pines/generar', { plan_id, count }).then(r => r.data),
  conexiones: () => apiClient.get('/conexiones').then(r => r.data),
  telemetria: () => apiClient.get('/admin/telemetria').then(r => r.data),
  actividad: () => apiClient.get('/admin/actividad').then(r => r.data),
  getSmtp: () => apiClient.get('/admin/settings/smtp').then(r => r.data),
  saveSmtp: (data) => apiClient.put('/admin/settings/smtp', data).then(r => r.data),
  testSmtp: () => apiClient.post('/admin/settings/smtp/test').then(r => r.data),
  mensajes: () => apiClient.get('/admin/mensajes').then(r => r.data),
  marcarLeido: (id) => apiClient.post(`/admin/mensajes/${id}/read`).then(r => r.data),
  borrarMensaje: (id) => apiClient.delete(`/admin/mensajes/${id}`).then(r => r.data),
};

// OpenVPN profile template (mock)
export function generateOvpnProfile(pin) {
  return `# MicrolinkVPN OpenVPN profile
# PIN: ${pin.code}
# Grupo: ${pin.grupo}
# Vence: ${new Date(pin.expires_at).toISOString()}
client
dev tun
proto udp
remote vpn.microlinkvpn.com 1194
resolv-retry infinite
nobind
persist-key
persist-tun
remote-cert-tls server
cipher AES-256-CBC
auth SHA256
verb 3
auth-user-pass
# Credenciales:
# user: ${pin.vpn_username}
# pass: ${pin.vpn_password}
<ca>
-----BEGIN CERTIFICATE-----
MIIDQjCCAiqgAwIBAgIUDUMMY... (template — placeholder)
-----END CERTIFICATE-----
</ca>
<cert>
-----BEGIN CERTIFICATE-----
DUMMY_CERT_${pin.token}
-----END CERTIFICATE-----
</cert>
<key>
-----BEGIN PRIVATE KEY-----
DUMMY_KEY_${pin.token}
-----END PRIVATE KEY-----
</key>
`;
}

export function downloadOvpn(pin) {
  const content = generateOvpnProfile(pin);
  const blob = new Blob([content], { type: 'application/x-openvpn-profile' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `MicrolinkVPN_${pin.code}.ovpn`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
