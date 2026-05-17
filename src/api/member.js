import axios from "./axios";

export const getMembersAPI = () => {
  return axios.get("/members");
};
