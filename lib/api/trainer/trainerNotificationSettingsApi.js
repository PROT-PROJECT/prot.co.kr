import axiosInstance from "@/lib/util/axiosInstance";

const trainerNotificationSettingsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notification-settings", {...config, params: params});
    },

    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/notification-settings", params, config);
    },
}
export default trainerNotificationSettingsApi;
