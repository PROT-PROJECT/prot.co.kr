import axiosInstance from "@/lib/util/axiosInstance";

// 대표 회원 상담 신청 내역 (05). 대시보드 상담 카드와 상담 신청 화면(목록, 캘린더, 확인 패널)이 같이 쓴다
const ownerConsultationsApi = {
    // 분류 탭 건수 (total, statuses, purposes)
    counts(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/consultations/counts", {...config, params: params});
    },

    // 캘린더 (달의 상담 신청)
    calendar(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/consultations/calendar", {...config, params: params});
    },

    // 상담 신청 목록 (status, purpose, word, page, per_page)
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/consultations", {...config, params: params});
    },

    // 수락
    accept(consultationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/consultations/${consultationId}/accept`, params, config);
    },

    // 반려 (reject_reason)
    reject(consultationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/consultations/${consultationId}/reject`, params, config);
    },

    // 상담 완료 (수락한 상담의 방문일부터)
    complete(consultationId, config = {}) {
        return axiosInstance.patch(`/api/owner/consultations/${consultationId}/complete`, {}, config);
    },

    // 상담 결과 저장 (result). 완료한 상담에만
    saveResult(consultationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/consultations/${consultationId}/result`, params, config);
    },
}
export default ownerConsultationsApi;
