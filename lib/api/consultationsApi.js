import axiosInstance from "@/lib/util/axiosInstance";

const consultationsApi = {
    availableTimes(params = {}, config = {}) {
        return axiosInstance.get("/api/consultations/available-times", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/consultations", params, config);
    },
}
export default consultationsApi;
