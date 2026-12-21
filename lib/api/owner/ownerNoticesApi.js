import axiosInstance from "@/lib/util/axiosInstance";

const ownerNoticesApi = {
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/notices/summary", {...config, params: params});
    },

    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/notices", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/notices", params, config);
    },

    show(noticeId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/notices/${noticeId}`, {...config, params: params});
    },

    update(noticeId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/notices/${noticeId}`, params, config);
    },

    destroy(noticeId, params = {}, config = {}) {
        return axiosInstance.delete(`/api/owner/notices/${noticeId}`, {...config, params: params});
    },
}
export default ownerNoticesApi;
