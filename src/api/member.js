import axios from "./axios";

export const getMembersAPI = (params) => {
  return axios.get("/members", { params });
};
