import axiosInstance from "@/lib/util/axiosInstance";

// 회원이 받지 않았다고 답한 수업
const ownerLessonConfirmationsApi = {
    index(config = {}) {
        return axiosInstance.get("/api/owner/lesson-confirmations", config);
    },

    // is_deducted 1 이면 차감, 0 이면 수업 취소
    update(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/lessons/${lessonId}/confirmation`, params, config);
    },
}
export default ownerLessonConfirmationsApi;
