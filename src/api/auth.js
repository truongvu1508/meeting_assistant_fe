import axios from "./axios";

export const loginAPI = (email, password) => {
  return axios.post("/auth/login", { email, password });
};

export const registerAPI = (company_name, email, password) => {
  return axios.post("/auth/register", { company_name, email, password });
};

export const getAccountAPI = () => {
  return axios.get("/auth/account");
};

export const getMeAPI = () => {
  return axios.get("/users/me");
};
