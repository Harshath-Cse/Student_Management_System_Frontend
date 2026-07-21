import axios from 'axios';

const API_URL = 'http://localhost:8080/api/student/assessments';

export const getMyAssessments = async () => {
  const response = await axios.get(API_URL, {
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

export const submitAnswerPdf = async (assessmentId, file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axios.post(`${API_URL}/${assessmentId}/submit`, formData, {
    headers: { 
      Authorization: `Bearer ${localStorage.getItem('token')}`
    }
  });
  return response.data;
};
