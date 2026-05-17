import axios from "./axios";

export const analyzeMeetingAPI = (meetingId) => {
  return axios.post("/ai-analysis/analyze", { meetingId });
};

export const getAnalysisResultAPI = (analysisId) => {
  return axios.get(`/ai-analysis/result/${analysisId}`);
};

export const fetchMeetingAnalysisAPI = (meetingId) => {
  return axios.get(`/analysis/meetings/${meetingId}/analysis`);
};

export const fetchMeetingTasksAPI = (meetingId) => {
  return axios.get(`/analysis/meetings/${meetingId}/tasks`);
};

export const updateSummaryAPI = (summaryId, data) => {
  return axios.patch(`/analysis/summaries/${summaryId}`, data);
};

export const createTaskAPI = (data) => {
  return axios.post("/analysis/tasks", data);
};

export const updateTaskAPI = (taskId, data) => {
  return axios.patch(`/analysis/tasks/${taskId}`, data);
};

export const confirmTaskAPI = (taskId) => {
  return axios.post(`/analysis/tasks/${taskId}/confirm`);
};

export const rejectTaskAPI = (taskId, data = {}) => {
  return axios.post(`/analysis/tasks/${taskId}/reject`, data);
};

export const confirmAllTasksAPI = (meetingId) => {
  return axios.post(`/analysis/tasks/meetings/${meetingId}/confirm-all`);
};

export const syncTasksAPI = (meetingId) => {
  return axios.post(`/analysis/tasks/meetings/${meetingId}/sync`);
};


