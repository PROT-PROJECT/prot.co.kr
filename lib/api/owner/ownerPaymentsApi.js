import axiosInstance from "@/lib/util/axiosInstance";

// 대표 결제 내역 (10). 지금 센터의 PT 결제와 회원권 결제다
const ownerPaymentsApi = {
    // 숫자 카드 (started_at, ended_at. 보내지 않으면 이번달 1일 ~ 오늘). 매출, 지난달 대비 증감률, 1회 PT, 회원권, 환불 금액과 건수
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/payments/summary", {...config, params: params});
    },

    // PT 등록 내역 표 (started_at, ended_at, page, per_page). 최근 결제부터
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/payments", {...config, params: params});
    },

    // 결제 없이 발급된 PT 이용권에 결제 기록 (pt_ticket_id, method). 이용권마다 한 번, 0원 이용권은 거절한다
    record(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/payments", params, config);
    },

    // 결제 상세. 거래명세서에 쓸 센터(상호, 사업자등록번호, 주소, 대표자), 회원, 공급가액과 세액
    show(paymentId, config = {}) {
        return axiosInstance.get(`/api/owner/payments/${paymentId}`, config);
    },

    // 회원앱에서 토스페이먼츠로 받은 결제의 토스 영수증 주소(receipt_url)와 그 주소의 인증 화면에 넣을 값. 영수증이 없거나 조회하지 못하면 403 문구로 거절한다
    receipt(paymentId, config = {}) {
        return axiosInstance.get(`/api/owner/payments/${paymentId}/receipt`, config);
    },

    // 환불 (refund_amount). 한 결제는 한 번만, 결제 금액까지 환불한다
    refund(paymentId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/payments/${paymentId}/refund`, params, config);
    },

    // 해지·환불 진행 기록. 고치거나 지우지 않고 쌓는다
    refundRecords(paymentId, config = {}) {
        return axiosInstance.get(`/api/owner/payments/${paymentId}/refund-records`, config);
    },

    // (status: RECEIVED, REVIEWING, DONE, REJECTED, memo, used_center_id)
    addRefundRecord(paymentId, params = {}, config = {}) {
        return axiosInstance.post(`/api/owner/payments/${paymentId}/refund-records`, params, config);
    },
}
export default ownerPaymentsApi;
