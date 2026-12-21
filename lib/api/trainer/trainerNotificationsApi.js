import axiosInstance from "@/lib/util/axiosInstance";

const trainerNotificationsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notifications", {...config, params: params});
    },

    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notifications/summary", {...config, params: params});
    },

    readAll(params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/notifications/read-all", params, config);
    },

    read(notificationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/notifications/${notificationId}/read`, params, config);
    },
}
export default trainerNotificationsApi;
