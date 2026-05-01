import axios from "./axios";

export const fetchCompanyInfoAPI = () => {
  return axios.get("/company/info");
};

export const updateCompanyInfoAPI = (data) => {
  return axios.patch("/company/info", data);
};

export const fetchCompanyMembersAPI = () => {
  return axios.get("/company/members");
};
