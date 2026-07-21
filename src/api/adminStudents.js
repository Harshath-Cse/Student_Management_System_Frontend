import api from './axios';

export const getStudents = async (page = 0, size = 10, sort = 'id,asc') => {
  const response = await api.get(`/admin/students?page=${page}&size=${size}&sort=${sort}`);
  return response.data;
};

export const getPendingStudents = async (page = 0, size = 10) => {
  const response = await api.get(`/admin/students/pending?page=${page}&size=${size}`);
  return response.data;
};

export const approveStudent = async (id) => {
  const response = await api.patch(`/admin/students/${id}/approve`);
  return response.data;
};

export const searchStudents = async (regNo = '', department = '') => {
  const params = new URLSearchParams();
  if (regNo) params.append('regNo', regNo);
  if (department) params.append('department', department);
  
  const response = await api.get(`/admin/students/search?${params.toString()}`);
  return response.data;
};

export const getStudentById = async (id) => {
  const response = await api.get(`/admin/students/${id}`);
  return response.data;
};

export const createStudent = async (studentData) => {
  const response = await api.post('/admin/students', studentData);
  return response.data;
};

export const updateStudent = async (id, studentData) => {
  const response = await api.put(`/admin/students/${id}`, studentData);
  return response.data;
};

export const deleteStudent = async (id) => {
  const response = await api.delete(`/admin/students/${id}`);
  return response.data;
};

// --- MARK MANAGEMENT API ---

export const getStudentMarks = async (studentId) => {
  const response = await api.get(`/admin/students/${studentId}/marks`);
  return response.data;
};

export const addStudentMark = async (studentId, markData) => {
  const response = await api.post(`/admin/students/${studentId}/marks`, markData);
  return response.data;
};

export const deleteStudentMark = async (markId) => {
  const response = await api.delete(`/admin/students/marks/${markId}`);
  return response.data;
};

// --- ATTENDANCE MANAGEMENT API ---

export const getStudentAttendance = async (studentId) => {
  const response = await api.get(`/admin/students/${studentId}/attendance`);
  return response.data;
};

export const addStudentAttendance = async (studentId, attendanceData) => {
  const response = await api.post(`/admin/students/${studentId}/attendance`, attendanceData);
  return response.data;
};

export const deleteStudentAttendance = async (attendanceId) => {
  const response = await api.delete(`/admin/students/attendance/${attendanceId}`);
  return response.data;
};

// --- ANALYTICS API ---

export const getAnalytics = async () => {
  const response = await api.get('/admin/analytics');
  return response.data;
};
