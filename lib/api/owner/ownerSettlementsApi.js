import axiosInstance from "@/lib/util/axiosInstance";

// 대표 월 정산. 지금 센터의 정산과 정산 설정이다. 돈을 보내지 않고 확정 금액만 남긴다
const ownerSettlementsApi = {
    // 그 달(month: 'YYYY-MM', 없으면 이번달)의 트레이너별 확정, 마감 대상, 보류 금액과 수업 목록
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/settlements", {...config, params: params});
    },

    // 끝난 달 마감 (month, expected_amount, expected_count: 화면에서 본 마감 대상 합계와 건수). 뒤에 보류가 풀린 수업은 다시 마감해 더 확정한다
    close(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/settlements/close", params, config);
    },

    // 이의가 있는 수업 보류 (reason)
    hold(lessonId, params = {}, config = {}) {
        return axiosInstance.post(`/api/owner/settlements/lessons/${lessonId}/hold`, params, config);
    },

    release(lessonId, config = {}) {
        return axiosInstance.delete(`/api/owner/settlements/lessons/${lessonId}/hold`, config);
    },

    // 마감일, 사업자 정식명칭, 지점 계약서와 트레이너별 고용 형태, 지급률
    setting(config = {}) {
        return axiosInstance.get("/api/owner/settlement-setting", config);
    },

    updateSetting(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/settlement-setting", params, config);
    },

    updateTrainer(trainerId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/settlement-setting/trainers/${trainerId}`, params, config);
    },
}
export default ownerSettlementsApi;
