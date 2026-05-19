import { createSlice } from '@reduxjs/toolkit';

const storedToken =
  (typeof window !== "undefined" &&
    (localStorage.getItem("access_token") ||
     sessionStorage.getItem("access_token"))) ||
  null;

const storedUser =
  typeof window !== "undefined" && localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user"))
    : null;

const initialState = {
  isAuthenticated: !!storedToken,
  user: storedUser,       
  token: storedToken,     
  companyId: storedUser?.company_id || storedUser?.companyId || null,        
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('access_token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('user');
    },
    setUser: (state, action) => {
      state.user = {
        ...(state.user || {}),
        ...action.payload,
      };
      state.isAuthenticated = true;
      localStorage.setItem('user', JSON.stringify(state.user));
    },
    setCompanyID: (state, action) => {
      state.companyId = action.payload;
    },
  },
});

export const { loginSuccess, logout, setUser, setCompanyID } = authSlice.actions;
export default authSlice.reducer;
