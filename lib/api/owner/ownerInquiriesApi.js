import axiosInstance from "@/lib/util/axiosInstance";

// 대표 헬스장 문의 내역 (14). 대시보드 문의 카드와 문의 패널이 같이 쓴다
const ownerInquiriesApi = {
    // 전체 문의 수(total_count)와 미응답 수(pending_count)
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/inquiries/summary", {...config, params: params});
    },

    // 문의 목록 (status, page, per_page). 최근에 들어온 문의가 위다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/inquiries", {...config, params: params});
    },

    // 문의 상세
    show(inquiryId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/inquiries/${inquiryId}`, {...config, params: params});
    },

    // 답변 전송 (answer)
    answer(inquiryId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/inquiries/${inquiryId}/answer`, params, config);
    },
}
export default ownerInquiriesApi;
