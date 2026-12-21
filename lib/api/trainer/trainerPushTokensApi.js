import axiosInstance from "@/lib/util/axiosInstance";

const trainerPushTokensApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/push-tokens", params, config);
    },

    destroy(params = {}, config = {}) {
        return axiosInstance.delete("/api/trainer/push-tokens", {...config, params: params});
    },
}
export default trainerPushTokensApi;
