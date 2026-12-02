import API from "./api";

// ========================================
// USERS / PASSENGERS SERVICES
// ========================================

export const getUsersApi = async ({
  status = "all",
  gender = "all",
  isPhoneVerified = "all",
  isOnboardingCompleted = "all",
  dateFrom = "",
  dateTo = "",
  search = "",
  page = 1,
  limit = 20,
} = {}) => {
  const { data } = await API.get("/admins/users", {
    params: {
      status,
      gender,
      isPhoneVerified,
      isOnboardingCompleted,
      dateFrom,
      dateTo,
      search,
      page,
      limit,
    },
  });
  return data;
};

export const getUserByIdApi = async (userId) => {
  const { data } = await API.get(`/admins/users/${userId}`);
  return data;
};

export const getUserBookingsApi = async (
  userId,
  {
    status = "all",
    dateFrom = "",
    dateTo = "",
    search = "",
    page = 1,
    limit = 20,
  } = {}
) => {
  const { data } = await API.get(`/admins/users/${userId}/bookings`, {
    params: {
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

export const getUserPaymentsApi = async (
  userId,
  {
    paymentStatus = "all",
    advancePaymentStatus = "all",
    paymentMethod = "all",
    dateFrom = "",
    dateTo = "",
    search = "",
    page = 1,
    limit = 20,
  } = {}
) => {
  const { data } = await API.get(`/admins/users/${userId}/payments`, {
    params: {
      paymentStatus,
      advancePaymentStatus,
      paymentMethod,
      dateFrom,
      dateTo,
      search,
      page,
      limit,
    },
  });
  return data;
};

export const updateUserStatusApi = async ({ userId, status }) => {
  try {
    const { data } = await API.patch(`/admins/users/${userId}/status`, { status });
    return data;
  } catch (error) {
    if (error.response?.status === 405) {
      const { data } = await API.put(`/admins/users/${userId}/status`, { status });
      return data;
    }
    throw error;
  }
};
