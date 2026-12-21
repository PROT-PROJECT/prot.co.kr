import axiosInstance from "@/lib/util/axiosInstance";

const checkInsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/check-ins", {...config, params: params});
    },

    reward(config = {}) {
        return axiosInstance.get("/api/check-ins/reward", config);
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/check-ins", params, config);
    },
}
export default checkInsApi;
