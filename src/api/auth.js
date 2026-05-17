import { authInstance as axios } from "./axios";

export const loginAPI = (email, password) => {
  return axios.post("/auth/login", { email, password });
};

export const registerAPI = ( email, password, full_name) => {
  return axios.post("/users/register", { email, password, full_name });
};

export const getAccountAPI = () => {
  return axios.get("/auth/account");
};

export const updateOnboardingAPI = (userId, isOnboarded) => {
  return axios.put(`/users/${userId}`, { is_onboarded: isOnboarded });
};

export const getMeAPI = () => {
  return axios.get("/users/me");
};
