import axiosInstance from "@/lib/util/axiosInstance";

// 알림설정 (15)
const notificationSettingsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/notification-settings", {...config, params: params});
    },

    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/notification-settings", params, config);
    },
}
export default notificationSettingsApi;
