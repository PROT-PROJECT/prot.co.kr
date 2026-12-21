import axiosInstance from "@/lib/util/axiosInstance";

const ownerPointsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/points", {...config, params: params});
    },

    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/points/summary", {...config, params: params});
    },

    adjust(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/points/adjustments", params, config);
    },

    histories(centerUserId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/points/center-users/${centerUserId}/histories`, {...config, params: params});
    },
};
export default ownerPointsApi;
