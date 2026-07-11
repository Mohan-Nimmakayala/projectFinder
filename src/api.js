import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

let token = null;
let userId = null;

export function setAuth(tokenValue, userIdValue) {
  token = tokenValue;
  userId = userIdValue;

  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;

  if (userId) api.defaults.headers.common.UserId = userId;
  else delete api.defaults.headers.common.UserId;
}

export function restoreAuth() {
  const savedToken = localStorage.getItem('pf_token');
  const savedUserId = localStorage.getItem('pf_userId');
  if (savedToken && savedUserId) {
    setAuth(savedToken, savedUserId);
    return true;
  }
  return false;
}

export function clearAuth() {
  localStorage.removeItem('pf_token');
  localStorage.removeItem('pf_userId');
  setAuth(null, null);
}

function decodeJwt(tokenValue) {
  try {
    const payload = tokenValue.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(atob(payload).split('').map((char) => {
      return `%${(`00${char.charCodeAt(0).toString(16)}`).slice(-2)}`;
    }).join('')));
  } catch {
    return null;
  }
}

async function finishAuth(tokenValue) {
  const payload = decodeJwt(tokenValue);
  if (!payload?.userId) throw new Error('The server returned an invalid login token.');
  setAuth(tokenValue, payload.userId);
  localStorage.setItem('pf_token', tokenValue);
  localStorage.setItem('pf_userId', String(payload.userId));
  const { data: user } = await api.get('/auth/me');
  return { token: tokenValue, user };
}

export async function login(payload) {
  const { data } = await api.post('/auth/login', payload);
  return finishAuth(data);
}

export async function register(payload) {
  const { data } = await api.post('/auth/register', payload);
  return finishAuth(data);
}

export async function getMe() {
  const { data } = await api.get('/auth/me');
  return data;
}

export async function listCategories() {
  const { data } = await api.get('/categories');
  return data;
}

export async function listSkills() {
  const { data } = await api.get('/skills');
  return data;
}

export async function saveProfile(payload) {
  const { data } = await api.post('/profile', payload);
  return data;
}

export async function getProfile() {
  const { data } = await api.get('/profile');
  return data;
}

export async function getUserProfile(userId) {
  const { data } = await api.get(`/users/${userId}/profile`);
  return data;
}

export async function listProjects(filters = {}) {
  const params = {};
  if (filters.keyword) params.keyword = filters.keyword;
  if (filters.categoryId && filters.categoryId !== 'ALL') params.categoryId = filters.categoryId;
  const { data } = await api.get('/projects', { params });
  return data;
}

export async function getProject(id) {
  const { data } = await api.get(`/projects/${id}`);
  return data;
}

export async function createProject(payload) {
  const { data } = await api.post('/projects', payload);
  return data;
}

export async function listCreatedProjects() {
  const { data } = await api.get('/projects/my/created');
  return data;
}

export async function listJoinedProjects() {
  const { data } = await api.get('/projects/my/joined');
  return data;
}

export async function updateProjectStatus(projectId, status, outcomeUrl = '') {
  await api.patch(`/projects/${projectId}/status`, { status, outcomeUrl });
}

export async function applyToRole(roleId, coverNote) {
  await api.post(`/roles/${roleId}/apply`, { coverNote });
}

export async function listMyApplications() {
  const { data } = await api.get('/applications/my');
  return data;
}

export async function withdrawApplication(applicationId) {
  await api.patch(`/applications/${applicationId}/withdraw`);
}

export async function listProjectApplications(projectId) {
  const { data } = await api.get(`/projects/${projectId}/applications`);
  return data;
}

export async function reviewApplication(applicationId, status, reviewNote = '') {
  const action = status === 'ACCEPTED' ? 'ACCEPT' : 'REJECT';
  await api.patch(`/applications/${applicationId}/review`, { action, reviewNote });
}

export async function listNotifications() {
  const { data } = await api.get('/notifications');
  return data;
}

export async function markNotificationRead(id) {
  await api.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead() {
  await api.patch('/notifications/read-all');
}

export async function adminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

export async function adminSkills() {
  const { data } = await api.get('/admin/skills');
  return data;
}

export async function adminAddSkill(name) {
  const { data } = await api.post('/admin/skills', { name });
  return data;
}

export async function adminToggleSkill(id) {
  const { data } = await api.patch(`/admin/skills/${id}/toggle`);
  return data;
}

export async function adminCategories() {
  const { data } = await api.get('/admin/categories');
  return data;
}

export async function adminAddCategory(name) {
  const { data } = await api.post('/admin/categories', { name });
  return data;
}

export async function adminToggleCategory(id) {
  const { data } = await api.patch(`/admin/categories/${id}/toggle`);
  return data;
}

export async function adminUsers() {
  const { data } = await api.get('/admin/users');
  return data;
}

export async function adminSuspendUser(id) {
  const { data } = await api.patch(`/admin/users/${id}/suspend`);
  return data;
}

export async function adminProjects() {
  const { data } = await api.get('/admin/projects');
  return data;
}

export async function adminRemoveProject(id) {
  await api.delete(`/admin/projects/${id}`);
}

export async function deleteProject(projectId) {
  await api.delete(`/projects/${projectId}`);
}

export function errorMessage(error) {
  const data = error?.response?.data;
  if (typeof data === 'string' && data.length > 0) return data;
  if (data && typeof data === 'object') return data.message || data.error || JSON.stringify(data);
  return error?.message || 'Something went wrong.';
}
