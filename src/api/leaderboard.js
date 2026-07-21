import api from './axios';

export const getLeaderboard = async (department = '') => {
  const url = department ? `/student/leaderboard?department=${department}` : '/student/leaderboard';
  const response = await api.get(url);
  return response.data;
};
