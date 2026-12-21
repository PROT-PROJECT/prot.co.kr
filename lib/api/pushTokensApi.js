import axiosInstance from "@/lib/util/axiosInstance";

const pushTokensApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/push-tokens", params, config);
    },

    destroy(params = {}, config = {}) {
        return axiosInstance.delete("/api/push-tokens", {...config, params: params});
    },
}
export default pushTokensApi;
