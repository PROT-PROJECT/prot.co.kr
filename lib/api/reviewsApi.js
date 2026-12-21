import axiosInstance from "@/lib/util/axiosInstance";

const reviewsApi = {
    destroy(id, config = {}) {
        return axiosInstance.delete("/api/reviews/" + id, config);
    },
    report(id, params = {}, config = {}) {
        return axiosInstance.post("/api/reviews/" + id + "/reports", params, config);
    },
}
export default reviewsApi;
