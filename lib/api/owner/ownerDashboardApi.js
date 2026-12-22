import axiosInstance from "@/lib/util/axiosInstance";

// 대표 대시보드 KPI 카드, 트레이너 일일 PT 시간표, 방금 작성된 수업 일지 (03). 문의 카드는 ownerInquiriesApi, 상담 카드는 ownerConsultationsApi 를 쓴다
const ownerDashboardApi = {
    // KPI 카드 4개와 기간 (started_at, ended_at. 주지 않으면 이번달 1일 ~ 오늘)
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/dashboard", {...config, params: params});
    },

    // 트레이너 일일 PT 시간표 (Figma 수정본 12-04). 오늘 근무하거나 수업이 있는 트레이너마다 근무 구간과 수업, 소속 트레이너 수와 오늘 수업, 완료 수
    trainerTimetable(config = {}) {
        return axiosInstance.get("/api/owner/dashboard/trainer-timetable", config);
    },

    // 방금 작성된 수업 일지 (per_page). 일지마다 lesson.trainer, lesson.center_user, exercises 가 같이 온다
    lessonJournals(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/dashboard/lesson-journals", {...config, params: params});
    },
}
export default ownerDashboardApi;
