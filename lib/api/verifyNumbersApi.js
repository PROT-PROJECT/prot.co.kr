import axiosInstance from "@/lib/util/axiosInstance";

const verifyNumbersApi = {

    // 저장
    store(params = {}) {
        return axiosInstance.post("/api/verify-numbers", params);
    },

    // 수정
    update(params = {}) {
        return axiosInstance.patch("/api/verify-numbers", params);
    },

}
export default verifyNumbersApi;
