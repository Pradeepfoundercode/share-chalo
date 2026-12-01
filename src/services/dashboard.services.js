import API from "./api";

// ========================================
// DASHBOARD OVERVIEW API
// ========================================

/**
 * Fetch Admin Dashboard Overview
 * @param {Object} params
 * @param {string} [params.timeframe] - 'today' | 'this_weak' | 'this_month'
 * @param {string} [params.dateFrom] - YYYY-MM-DD
 * @param {string} [params.dateTo] - YYYY-MM-DD
 */
export const getDashboardOverviewApi = async (params = {}) => {
  const { data } = await API.get("/admins/dashboard", { params });
  return data;
};
