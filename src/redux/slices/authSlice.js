import { createSlice } from '@reduxjs/toolkit';

const token = localStorage.getItem('access_token');
const user = localStorage.getItem('user');

const initialState = {
  isAuthenticated: !!token,
  user: user ? JSON.parse(user) : null,
  token: token || null,
  companyId: null, 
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
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    setCompanyID: (state, action) => {
      state.companyId = action.payload;
    }
  },
});

export const { loginSuccess, logout, setUser, setCompanyID } = authSlice.actions;
export default authSlice.reducer;
