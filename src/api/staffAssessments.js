import axios from 'axios';

const API_URL = 'http://localhost:8080/api/assessments';

export const getAssessments = async () => {
  const response = await axios.get(API_URL, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return response.data;
};

export const createAssessment = async (assessmentData) => {
  const formData = new FormData();
  formData.append('name', assessmentData.name);
  formData.append('startDate', assessmentData.startDate);
  formData.append('endDate', assessmentData.endDate);
  formData.append('totalMarks', assessmentData.totalMarks);
  if (assessmentData.file && assessmentData.file[0]) {
    formData.append('file', assessmentData.file[0]);
  }
  const response = await axios.post(API_URL, formData, {
    headers: { 
      Authorization: `Bearer ${localStorage.getItem('token')}`
    }
  });
  return response.data;
};

export const addMarksToAssessment = async (assessmentId, marks) => {
  const response = await axios.post(`${API_URL}/${assessmentId}/marks`, marks, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return response.data;
};

export const deleteAssessment = async (assessmentId) => {
  const response = await axios.delete(`${API_URL}/${assessmentId}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return response.data;
};

export const downloadQuestionPdf = async (assessmentId) => {
  const response = await axios.get(`${API_URL}/${assessmentId}/question-pdf`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    responseType: 'blob'
  });
  return response.data;
};

export const downloadStudentAnswerPdf = async (assessmentId, studentId) => {
  const response = await axios.get(`${API_URL}/${assessmentId}/submissions/${studentId}/answer-pdf`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    responseType: 'blob'
  });
  return response.data;
};
