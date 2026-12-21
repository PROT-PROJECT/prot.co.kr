import axiosInstance from "@/lib/util/axiosInstance";

const ownerCenterUsersApi = {
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-users/summary", {...config, params: params});
    },

    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-users", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/center-users", params, config);
    },

    update(centerUserId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/center-users/${centerUserId}`, params, config);
    },

    destroy(centerUserId, params = {}, config = {}) {
        return axiosInstance.delete(`/api/owner/center-users/${centerUserId}`, {...config, params: params});
    },

    requestLink(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/center-users/link-requests", params, config);
    },
}
export default ownerCenterUsersApi;
