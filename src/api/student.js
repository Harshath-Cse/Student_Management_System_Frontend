import api from './axios';

export const getMyProfile = async () => {
  const response = await api.get('/student/me');
  return response.data;
};

export const updateMyProfile = async (updateData) => {
  const response = await api.put('/student/me', updateData);
  return response.data;
};

export const changePassword = async (passwords) => {
  const response = await api.put('/student/me/password', passwords);
  return response.data;
};

export const getMyMarks = async () => {
  const response = await api.get('/student/me/marks');
  return response.data;
};

export const getMyAttendance = async () => {
  const response = await api.get('/student/me/attendance');
  return response.data;
};
