import axios from "./axios";

export const fetchMeetingsAPI = () => {
  return axios.get("/meetings");
};

export const fetchMeetingDetailAPI = (id) => {
  return axios.get(`/meetings/${id}`);
};

export const createMeetingAPI = (data) => {
  return axios.post("/meetings", data);
};
