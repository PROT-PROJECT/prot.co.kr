import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 이번달 PT 현황 (10)
const trainerSettlementApi = {
    // 이번달 PT 수(lesson_count), 결제 건수, 정산 금액. 지금 센터가 없으면 모두 0
    show(config = {}) {
        return axiosInstance.get("/api/trainer/settlement", config);
    },

    // 마감 전에 확인하는 지난달 정산표 (month: 'YYYY-MM', 없으면 지난달)
    sheet(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/settlement-sheet", {...config, params: params});
    },

    // 정산표 확인 (month, expected_amount: 화면에서 본 세전 합계)
    confirmSheet(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/settlement-sheet/confirm", params, config);
    },

    // 수업별 이의제기 (reason). 대표가 풀 때까지 그 수업료만 마감에서 빠진다
    objectLesson(lessonId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/settlement-sheet/lessons/${lessonId}/objection`, params, config);
    },
}
export default trainerSettlementApi;
