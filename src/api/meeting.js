import axios from "./axios";

export const fetchMeetingsAPI = (company_id) => {
  return axios.get(`/meetings/?company_id=${company_id}`);
};

export const fetchMeetingDetailAPI = (id) => {
  return axios.get(`/meetings/${id}`);
};

export const createMeetingAPI = (data, config = {}) => {
  return axios.post("/meetings/", data, config);
};
