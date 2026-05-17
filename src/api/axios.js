import axios from "axios";

// ─── Service URLs ─────────────────────────────────────────────────────────────
const SERVICES = {
  auth:    import.meta.env.VITE_AUTH_SERVICE_URL,
  meeting: import.meta.env.VITE_MEETING_SERVICE_URL,
  company: import.meta.env.VITE_COMPANY_SERVICE_URL,
  trello:  import.meta.env.VITE_TRELLO_SERVICE_URL,
};

// ─── Factory ──────────────────────────────────────────────────────────────────
const createInstance = (baseURL) => {
  const instance = axios.create({ baseURL, timeout: 10000 });

  // Request: gắn token (giữ HEAD, bổ sung fallback sessionStorage từ c043c65)
  instance.interceptors.request.use(
    (config) => {
      const token =
        localStorage.getItem("access_token") ||
        sessionStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  // Response
  instance.interceptors.response.use(
    (response) => response.data, // ← giữ từ HEAD
    async (error) => {
      const original = error.config;

      // Token hết hạn → thử refresh
      if (error.response?.status === 401 && !original._retry) {
        original._retry = true;
        try {
          const refreshToken = localStorage.getItem("refresh_token");
          const { data } = await axios.post(
            `${SERVICES.auth}/auth/refresh`,
            { refreshToken },
          );
          localStorage.setItem("access_token", data.access_token);
          original.headers.Authorization = `Bearer ${data.access_token}`;
          return instance(original);
        } catch {
          localStorage.clear();
          window.location.href = "/login";
          return Promise.reject(error);
        }
      }

      return Promise.reject(error.response?.data ?? error);
    },
  );

  return instance;
};

export const authInstance    = createInstance(SERVICES.auth);
export const meetingInstance = createInstance(SERVICES.meeting);
export const trelloInstance  = createInstance(SERVICES.trello);
export const companyInstance = createInstance(SERVICES.company);