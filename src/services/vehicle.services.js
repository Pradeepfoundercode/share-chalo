import API from "./api";

// ==========================================
// VEHICLES APIs
// ==========================================

// GET Vehicles list with pagination & server-side filters
export const getVehiclesApi = async ({
  category = "",
  status = "all",
  approvalStatus = "all",
  brandId = "",
  typeId = "",
  modelId = "",
  colorId = "",
  driverId = "",
  minSeats = "",
  maxSeats = "",
  city = "",
  dateFrom = "",
  dateTo = "",
  search = "",
  page = 1,
  limit = 20,
} = {}) => {
  const { data } = await API.get("/admins/vehicles", {
    params: {
      category,
      status,
      approvalStatus,
      brandId,
      typeId,
      modelId,
      colorId,
      driverId,
      minSeats,
      maxSeats,
      city,
      dateFrom,
      dateTo,
      search,
      page,
      limit,
    },
  });
  return data;
};

// GET Single Vehicle Details by ID
export const getVehicleByIdApi = async (vehicleId) => {
  const { data } = await API.get(`/admins/vehicles/${vehicleId}`);
  return data;
};
