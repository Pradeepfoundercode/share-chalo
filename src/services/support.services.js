import API from "./api";

// ========================================
// SUPPORT & COMPLAINTS SERVICES
// ========================================

export const getSupportTicketsApi = async ({
  userType = "all",
  status = "all",
  dateFrom = "",
  dateTo = "",
  search = "",
  page = 1,
  limit = 20,
} = {}) => {
  const { data } = await API.get("/admins/support-tickets", {
    params: {
      userType,
      status,
      dateFrom,
      dateTo,
      search,
      page,
      limit,
    },
  });
  return data;
};

export const getSupportTicketByIdApi = async (ticketId) => {
  const { data } = await API.get(`/admins/support-tickets/${ticketId}`);
  return data;
};

export const updateSupportTicketApi = async (ticketId, payload) => {
  const { data } = await API.patch(`/admins/support-tickets/${ticketId}`, payload);
  return data;
};
