import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 알림 설정 (15). 트레이너 6항목(PUSH, NEWS, PROMOTION, MESSAGE, ATTENDANCE, PT_BOOKING)
const trainerNotificationSettingsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notification-settings", {...config, params: params});
    },

    // 스위치 하나 바꾸기 (type, is_enabled). 응답은 바뀐 6항목이다
    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/notification-settings", params, config);
    },
}
export default trainerNotificationSettingsApi;
