import axios from "./axios";

export const uploadAudioAPI = (formData) => {
  return axios.post("/transcription/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getTranscriptionStatusAPI = (jobId) => {
  return axios.get(`/transcription/status/${jobId}`);
};
