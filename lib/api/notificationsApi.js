import axiosInstance from "@/lib/util/axiosInstance";

const notificationsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/notifications", {...config, params: params});
    },

    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/notifications/summary", {...config, params: params});
    },

    readAll(params = {}, config = {}) {
        return axiosInstance.patch("/api/notifications/read-all", params, config);
    },

    read(notificationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/notifications/${notificationId}/read`, params, config);
    },
}
export default notificationsApi;
