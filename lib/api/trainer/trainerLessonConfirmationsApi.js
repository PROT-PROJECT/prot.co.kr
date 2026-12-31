import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 수업 확인 현황, 노쇼, 회차 복구
const trainerLessonConfirmationsApi = {
    index(config = {}) {
        return axiosInstance.get("/api/trainer/lesson-confirmations", config);
    },

    noShow(lessonId, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/no-show`, {}, config);
    },

    // 취소 기한이 지난 뒤 미리 연락을 받은 수업. 노쇼가 아니고 1회가 차감된다
    lateCancel(lessonId, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/late-cancel`, {}, config);
    },

    restore(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/restore`, params, config);
    },
}
export default trainerLessonConfirmationsApi;
