import axiosInstance from "@/lib/util/axiosInstance";

// 대표의 휴회 승인, 거절, 직접 등록
const ownerMembershipPausesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/membership-pauses", {...config, params: params});
    },

    preview(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/membership-pauses/preview", {...config, params: params});
    },

    show(pauseId, config = {}) {
        return axiosInstance.get(`/api/owner/membership-pauses/${pauseId}`, config);
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/membership-pauses", params, config);
    },

    approve(pauseId, config = {}) {
        return axiosInstance.post(`/api/owner/membership-pauses/${pauseId}/approve`, {}, config);
    },

    reject(pauseId, params = {}, config = {}) {
        return axiosInstance.post(`/api/owner/membership-pauses/${pauseId}/reject`, params, config);
    },
};
export default ownerMembershipPausesApi;
