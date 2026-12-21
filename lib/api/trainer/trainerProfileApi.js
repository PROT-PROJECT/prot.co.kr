import axiosInstance from "@/lib/util/axiosInstance";

const trainerProfileApi = {
    show(config = {}) {
        return axiosInstance.get("/api/trainer/profile", config);
    },

    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/profile", params, config);
    },

    updateBookingPolicy(params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/booking-policy", params, config);
    },
}
export default trainerProfileApi;
