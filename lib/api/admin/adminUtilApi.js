import axiosInstance from "@/lib/util/axiosInstance";

const adminUtilApi = {
    sequence(params = {}) {
        return axiosInstance.patch("/api/admin/sequence", params);
    },

    update(params = {}) {
        return axiosInstance.patch("/api/admin/update", params);
    },
}
export default adminUtilApi;
