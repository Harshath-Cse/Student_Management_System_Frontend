import api from './axios';

export const loginApi = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

export const signupApi = async (data, role = 'student') => {
  const response = await api.post(`/auth/signup/${role.toLowerCase()}`, data);
  return response.data;
};
