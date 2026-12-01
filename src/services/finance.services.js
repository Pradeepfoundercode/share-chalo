import API from "./api";

// ==========================================
// FINANCE & WALLETS APIs
// ==========================================

// GET Finance Overview
export const getFinanceOverviewApi = async (params) => {
  const { data } = await API.get("/admins/finance", { params });
  return data;
};

// GET Finance Transactions (Online Payments, Cash Collections, etc.)
export const getFinanceTransactionsApi = async (params = {}) => {
  const { data } = await API.get("/admins/finance/transactions", { params });
  return data;
};

// GET Finance Settlements (Driver settlements & wallet balances)
export const getFinanceSettlementsApi = async (params = {}) => {
  const { data } = await API.get("/admins/finance/settlements", { params });
  return data;
};
