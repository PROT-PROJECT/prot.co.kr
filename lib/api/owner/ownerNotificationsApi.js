import axiosInstance from "@/lib/util/axiosInstance";

// 대표 웹 알림 패널. 가진 모든 지점의 알림이다
const ownerNotificationsApi = {
    // unread 1 이면 읽지 않은 것만, page
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/notifications", {...config, params: params});
    },

    // total_count, unread_count
    summary(config = {}) {
        return axiosInstance.get("/api/owner/notifications/summary", config);
    },

    readAll(config = {}) {
        return axiosInstance.patch("/api/owner/notifications/read-all", {}, config);
    },

    read(notificationId, config = {}) {
        return axiosInstance.patch(`/api/owner/notifications/${notificationId}/read`, {}, config);
    },
}
export default ownerNotificationsApi;
