import axiosInstance from "@/lib/util/axiosInstance";

// 대표 승인을 기다리는 요청 (회원의 예약 변경·취소, 트레이너의 마감한 수업 회차 복구)
const ownerLessonRequestsApi = {
    index(config = {}) {
        return axiosInstance.get("/api/owner/lesson-requests", config);
    },

    approve(id, config = {}) {
        return axiosInstance.post(`/api/owner/lesson-requests/${id}/approve`, {}, config);
    },

    // params: reason (반려 사유, 요청한 사람에게 알림으로 간다)
    reject(id, params, config = {}) {
        return axiosInstance.post(`/api/owner/lesson-requests/${id}/reject`, params, config);
    },
}
export default ownerLessonRequestsApi;
