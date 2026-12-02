import API from "./api";

// ==========================================
// REVIEWS & RATINGS APIs
// ==========================================

// GET Reviews List
export const getReviewsApi = async ({
  reviewerRole = "all",
  rating = "",
  dateFrom = "",
  dateTo = "",
  search = "",
  page = 1,
  limit = 20,
} = {}) => {
  const { data } = await API.get("/admins/reviews", {
    params: {
      reviewerRole,
      rating,
      dateFrom,
      dateTo,
      search,
      page,
      limit,
    },
  });
  return data;
};
