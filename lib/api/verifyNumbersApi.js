import axiosInstance from "@/lib/util/axiosInstance";

const verifyNumbersApi = {
    store(params = {}) {
        return axiosInstance.post("/api/verify-numbers", params);
    },

    update(params = {}) {
        return axiosInstance.patch("/api/verify-numbers", params);
    },

}
export default verifyNumbersApi;
