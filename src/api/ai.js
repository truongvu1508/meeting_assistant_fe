import axios from "./axios";

export const analyzeMeetingAPI = (meetingId) => {
  return axios.post("/ai-analysis/analyze", { meetingId });
};

export const getAnalysisResultAPI = (analysisId) => {
  return axios.get(`/ai-analysis/result/${analysisId}`);
};
