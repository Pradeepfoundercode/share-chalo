import API from "./api";

// ==========================================
// REPORTS & ANALYTICS APIs
// ==========================================

export const getAnalyticsApi = async ({
  timeframe = "today",
  tab = "all",
  dateFrom = "",
  dateTo = "",
} = {}) => {
  const { data } = await API.get("/admins/analytics", {
    params: {
      timeframe,
      tab,
      dateFrom,
      dateTo,
    },
  });
  return data;
};
