import axios from "axios";

const URL_BACKEND = import.meta.env.VITE_URL_BACKEND;

// Create an axios instance with the base URL
const instance = axios.create({ baseURL: URL_BACKEND });

// Add a request interceptor
instance.interceptors.request.use(
  function (config) {
    // Handle the request before sending it
    return config;
  },
  function (error) {
    // Handle request errors
    return Promise.reject(error);
  },
);

// Add an interceptor to attach the token to the header
instance.interceptors.request.use(
  function (config) {
    if (typeof window !== "undefined" && window) {
      const token =
        window.localStorage.getItem("access_token") ||
        window.sessionStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = "Bearer " + token;
      }
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  },
);

// Response interceptor
instance.interceptors.response.use(
  // Handle successful responses (2xx status code)
  function (response) {
    // Return response data
    return response.data;
  },
  // Handle error responses (non-2xx status code)
  function (error) {
    // Return error response data when available
    if (error.response && error.response.data) {
      return error.response.data;
    }
    return Promise.reject(error);
  },
);

export default instance;
