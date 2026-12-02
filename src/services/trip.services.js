import API from "./api";

// ========================================
// TRIPS / RIDES SERVICES
// ========================================

export const getTripsApi = async ({
  filter = "all",
  vehicleCategory = "all",
  vehicleTypeId = "",
  driverId = "",
  dateFrom = "",
  dateTo = "",
  search = "",
  page = 1,
  limit = 20,
} = {}) => {
  const { data } = await API.get("/admins/trips", {
    params: {
      filter,
      vehicleCategory,
      vehicleTypeId,
      driverId,
      dateFrom,
      dateTo,
      search,
      page,
      limit,
    },
  });
  return data;
};

export const getTripByIdApi = async (tripId) => {
  const { data } = await API.get(`/admins/trips/${tripId}`);
  return data;
};
