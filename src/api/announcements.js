import api from './axios';

// Admin operations
export const getAllAnnouncements = async () => {
  const response = await api.get('/admin/announcements');
  return response.data;
};

export const createAnnouncement = async (announcementData) => {
  const response = await api.post('/admin/announcements', announcementData);
  return response.data;
};

export const deleteAnnouncement = async (id) => {
  const response = await api.delete(`/admin/announcements/${id}`);
  return response.data;
};

// Student operations
export const getStudentAnnouncements = async () => {
  const response = await api.get('/student/announcements');
  return response.data;
};

// Staff operations
export const getStaffAnnouncements = async () => {
  const response = await api.get('/staff/announcements');
  return response.data;
};

export const createStaffAnnouncement = async (announcementData) => {
  const response = await api.post('/staff/announcements', announcementData);
  return response.data;
};
