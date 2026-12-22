import axiosInstance from "@/lib/util/axiosInstance";

const adminUtilApi = {
    // 순서 변경
    sequence(params = {}) {
        return axiosInstance.patch("/api/admin/sequence", params);
    },

    // 수정
    update(params = {}) {
        return axiosInstance.patch("/api/admin/update", params);
    },
}
export default adminUtilApi;
