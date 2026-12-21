import axiosInstance from "@/lib/util/axiosInstance";

const trainerAvailabilitiesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/availabilities", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/availabilities", params, config);
    },
}
export default trainerAvailabilitiesApi;
