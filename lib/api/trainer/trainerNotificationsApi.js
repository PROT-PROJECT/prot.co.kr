import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 알림 (15). 회원 알림(notificationsApi)과 같은 모양이다
const trainerNotificationsApi = {
    // 알림 목록 (category, page). 30일 안 알림을 받은 시각 역순으로 준다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notifications", {...config, params: params});
    },

    // 알림 수 요약 (category). 칩 개수, 오늘 개수, 읽지 않은 수(unread_count, 홈 종 아이콘 점), 다가오는 수업(upcoming_lesson)
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notifications/summary", {...config, params: params});
    },

    // 모두 읽음
    readAll(params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/notifications/read-all", params, config);
    },

    // 한 건 읽음. 알림 카드를 누르거나 푸시를 열면 부른다
    read(notificationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/notifications/${notificationId}/read`, params, config);
    },
}
export default trainerNotificationsApi;
