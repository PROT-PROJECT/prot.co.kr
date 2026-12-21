import axiosInstance from "@/lib/util/axiosInstance";

const trainerPtBookingsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/pt-bookings", {...config, params: params});
    },

    show(id, config = {}) {
        return axiosInstance.get("/api/trainer/pt-bookings/" + id, config);
    },
    accept(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/pt-bookings/" + id + "/accept", params, config);
    },

    reject(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/pt-bookings/" + id + "/reject", params, config);
    },
}
export default trainerPtBookingsApi;
