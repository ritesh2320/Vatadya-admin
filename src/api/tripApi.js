import axiosInstance from "./axiosInstance";

/**
 * Creates a new trip in the database.
 */
export const createTrip = async (tripData) => {
  try {
    const response = await axiosInstance.post("/trip", tripData);
    return response.data;
  } catch (error) {
    console.error("API Error (createTrip):", error);
    throw error.response?.data || error;
  }
};

/**
 * Fetches all trips.
 */
export const getTrips = async () => {
  try {
    const response = await axiosInstance.get("/trip");
    return response.data;
  } catch (error) {
    console.error("API Error (getTrips):", error);
    throw error.response?.data || error;
  }
};

/**
 * Fetches a single trip by ID.
 */
export const getTripById = async (id) => {
  try {
    const response = await axiosInstance.get(`/trip/${id}`);
    return response.data.data || response.data;
  } catch (error) {
    console.error("API Error (getTripById):", error);
    throw error.response?.data || error;
  }
};

/**
 * Updates a trip by ID.
 */
export const updateTrip = async (id, tripData) => {
  try {
    const response = await axiosInstance.put(`/trip/${id}`, tripData);
    return response.data;
  } catch (error) {
    console.error("API Error (updateTrip):", error);
    throw error.response?.data || error;
  }
};

/**
 * Deletes a trip by ID.
 */
export const deleteTrip = async (id) => {
  try {
    const response = await axiosInstance.delete(`/trip/${id}`);
    return response.data;
  } catch (error) {
    console.error("API Error (deleteTrip):", error);
    throw error.response?.data || error;
  }
};
