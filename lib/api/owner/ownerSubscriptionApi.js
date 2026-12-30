import axiosInstance from "@/lib/util/axiosInstance";

// 대표 요금 결제 (고객 답 12-14). 지금 센터가 프로티에 내는 월 이용요금이다. 회원이 센터에 내는 PT 결제는 ownerPaymentsApi 다
// 이용요금을 결제하지 않아 이용할 수 없는 센터의 대표도 부를 수 있다
const ownerSubscriptionApi = {
    // 이용요금 구독. 해지 신청 모달이 보여줄 수(안내를 받을 회원과 트레이너, 응답하지 않은 PT 예약 신청)를 같이 준다
    show(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/subscription", {...config, params: params});
    },

    // 카드 등록, 변경 (auth_key, customer_key, agreed_amount, agreed_billing_day). 토스페이먼츠 카드 등록창이 돌려준 인증 키로 등록하고, 낼 이용요금이 있으면 이어서 결제한다
    // agreed_ 로 시작하는 값은 대표가 동의한 매월 결제 금액(부가세 포함)과 매월 결제일이다. 첫 결제와 이용이 끝난 뒤 다시 하는 결제(new_billing_day 가 있는 구독)에만 보낸다
    registerCard(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/subscription/card", params, config);
    },

    // 등록한 카드로 지금 결제 (거절된 첫 결제, 밀린 이용요금). 거절된 첫 결제는 registerCard 처럼 agreed_amount, agreed_billing_day 를 보낸다
    pay(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/subscription/pay", params, config);
    },

    // 해지 신청. 결제한 기간이 남았으면 그 마지막 날까지 이용하고, 지났으면 바로 이용이 끝난다
    cancel(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/subscription/cancel", params, config);
    },

    // 해지 취소. 이용 기간이 남은 해지 예정 센터만 된다
    undoCancel(params = {}, config = {}) {
        return axiosInstance.delete("/api/owner/subscription/cancel", {...config, params: params});
    },

    // 지점별 계약 조건 (무상, 할인, 정가 구간). 없으면 data 가 null
    contract(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/subscription/contract", {...config, params: params});
    },

    // 계약 조건의 금액과 일정에 동의 (contract_id)
    agreeContract(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/subscription/contract/agreement", params, config);
    },

    // 이용요금 결제 내역 (page, per_page). 최근 결제부터. 실패한 결제도 이유와 함께 준다
    payments(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/subscription/payments", {...config, params: params});
    },
}
export default ownerSubscriptionApi;
