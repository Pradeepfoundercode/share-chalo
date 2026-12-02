import API from "./api";

// ==========================================
// NOTIFICATIONS APIs
// ==========================================

// GET Notifications list
export const getNotificationsApi = async ({
  target = "all",
  status = "all",
  search = "",
  page = 1,
  limit = 20,
} = {}) => {
  const { data } = await API.get("/admins/notifications", {
    params: {
      target,
      status,
      search,
      page,
      limit,
    },
  });
  return data;
};

// GET Notification by ID
export const getNotificationByIdApi = async (notifId) => {
  const { data } = await API.get(`/admins/notifications/${notifId}`);
  return data;
};

// POST Create Notification
export const createNotificationApi = async (payload) => {
  const { data } = await API.post("/admins/notifications", payload);
  return data;
};

// DELETE Notification by ID
export const deleteNotificationApi = async (notifId) => {
  const { data } = await API.delete(`/admins/notifications/${notifId}`);
  return data;
};
