import { companyInstance as axios } from "./axios";

export const fetchCompanyInfoAPI = (companyId) => {
  return axios.get(`/companies/${companyId}`);
};

export const updateCompanyInfoAPI = (companyId, data) => {
  return axios.put(`/companies/${companyId}`, data);
};

export const updateCompanyTrelloKey = (companyId, apiKey, workspaceId) => {
  return axios.put(`/companies/${companyId}/trello/key`, {
    trello_api_key: apiKey, 
    trello_workspace_id: workspaceId,
  });
};

export const fetchCompanyMembersAPI = () => {
  return axios.get("/company/members");
};

export const createCompanyAPI = (formData) => {
  return axios.post("/companies", formData);
};


export const getTrelloAuthURL = (companyId) => {
  return axios.get(`/companies/${companyId}/trello/authorize`);
};

export const saveTrelloTokenAPI = (companyId, token) =>
  axios.post(`/companies/${companyId}/trello/callback?token=${token}`).then(res => res.data)

export const getGoogleAuthURL = (companyId) => {
  return axios.get(`/companies/${companyId}/google/authorize`);
};

export const saveGoogleCodeAPI = (companyId, code) => {
  return axios.post(
    `/companies/${companyId}/google/callback?code=${encodeURIComponent(code)}`,
  );
};

export const getGoogleCalendarsAPI = (companyId) => {
  return axios.get(`/companies/${companyId}/google/calendars`);
};

export const updateGoogleCalendarAPI = (companyId, calendarId) => {
  return axios.put(`/companies/${companyId}/google/calendar`, {
    calendar_id: calendarId,
  });
};

export const disconnectGoogleCalendarAPI = (companyId) => {
  return axios.delete(`/companies/${companyId}/google`);
};

export const createMemberAPI = (formData) => {
  return axios.post("/members", formData);
};

export const getAllMembersAPI = (params) => {
  return axios.get("/members", {params});
}

export const getCompanyByOwnerAPI = (accountId) =>{
  return axios.get(`/companies/owner/${accountId}`);
}

export const getMemberByIdAPI = (id) =>
  axios.get(`/members/${id}`);

export const updateMemberAPI = (id, formData) =>
  axios.put(`/members/${id}`, formData);

export const syncTrelloBoardsAPI = (data) => {
  // data: { company_id, trello_api_key, trello_token }
  return axios.post("/trello-boards/sync", data);
};

export const getCompanyTrelloBoardsAPI = (companyId) => {
  return axios.get(`/trello-boards/company/${companyId}`);
};

export const getAllCompanyTrelloBoardsAPI = () => {
  return axios.get("/trello-boards");
}
