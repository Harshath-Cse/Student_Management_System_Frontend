import api from './axios';

// Shared operations (Staff & Student)
export const submitLeaveRequest = async (leaveData) => {
  const response = await api.post('/leave', leaveData);
  return response.data;
};

export const getMyLeaveRequests = async () => {
  const response = await api.get('/leave/my-requests');
  return response.data;
};

export const deleteLeaveRequest = async (id) => {
  const response = await api.delete(`/leave/${id}`);
  return response.data;
};

// Role-specific operations
export const getStudentLeaveRequests = async () => {
  const response = await api.get('/leave/student-requests');
  return response.data;
};

export const getStaffLeaveRequests = async () => {
  const response = await api.get('/leave/staff-requests');
  return response.data;
};

// Shared admin/staff update operation
export const updateLeaveStatus = async (id, status) => {
  const response = await api.patch(`/leave/${id}/status`, { status });
  return response.data;
};
