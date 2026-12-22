import axiosInstance from "@/lib/util/axiosInstance";

// 알림 목록과 읽지 않은 수 (15)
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

    // 한 건 읽음. 알림 카드를 누르거나 푸시를 열면 부른다
    read(notificationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/notifications/${notificationId}/read`, params, config);
    },
}
export default notificationsApi;
