import api from './axios';

export const getStaff = async () => {
  const response = await api.get('/admin/staff');
  return response.data;
};

export const createStaff = async (staffData) => {
  const response = await api.post('/admin/staff', staffData);
  return response.data;
};

export const deleteStaff = async (id) => {
  const response = await api.delete(`/admin/staff/${id}`);
  return response.data;
};

export const getPendingStaff = async () => {
  const response = await api.get('/admin/staff/pending');
  return response.data;
};

export const approveStaff = async (id) => {
  const response = await api.patch(`/admin/staff/${id}/approve`);
  return response.data;
};
