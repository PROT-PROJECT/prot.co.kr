import axiosInstance from "@/lib/util/axiosInstance";

// PT 예약 신청과 신청내역 (07)
const ptBookingsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/pt-bookings", {...config, params: params});
    },

    // 무료 체험, 가진 다회권 신청. 결제 상품은 아래 결제 주문과 결제 승인으로 신청한다
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/pt-bookings", params, config);
    },

    // 결제 주문. 토스페이먼츠 결제창을 띄우기 전에 서버가 금액과 주문번호를 정한다 (order_id, order_name, amount)
    storeOrder(params = {}, config = {}) {
        return axiosInstance.post("/api/pt-bookings/orders", params, config);
    },

    // 결제 승인. 결제창이 successUrl 에 붙여 준 결제 키, 주문번호, 금액 (payment_key, order_id, amount). 응답은 신청 한 건이다
    confirmOrder(params = {}, config = {}) {
        return axiosInstance.post("/api/pt-bookings/orders/confirm", params, config);
    },

    // 신청 한 건 (예약 상세, 예약 관리, 예약 취소, 일정 변경 화면). 장소(center)와 트레이너 예약 정책(trainer_allows_reschedule, trainer_allows_cancel)이 있다
    show(id, config = {}) {
        return axiosInstance.get("/api/pt-bookings/" + id, config);
    },

    // 대기 신청과 시작 전인 승인 신청 취소
    cancel(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/pt-bookings/" + id + "/cancel", params, config);
    },

    // 예약 변경 시간 칸 (오늘부터 14일, 지금 예약 시각은 빠진다)
    slots(id, config = {}) {
        return axiosInstance.get("/api/pt-bookings/" + id + "/slots", config);
    },

    // 예약 변경 (date, start_time). 신청 뒤 24시간 안에 한 번
    reschedule(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/pt-bookings/" + id + "/reschedule", params, config);
    },

    // 확정된 수업의 시간 변경 요청 (date, start_time). 트레이너가 승인해야 바뀐다. 응답에 change_approval_required 가 1 일 때만 부른다
    requestChange(id, params = {}, config = {}) {
        return axiosInstance.post("/api/pt-bookings/" + id + "/change-requests", {type: 'RESCHEDULE', ...params}, config);
    },

    // 기다리는 시간 변경 요청 철회
    withdrawChange(id, config = {}) {
        return axiosInstance.delete("/api/pt-bookings/" + id + "/change-requests", config);
    },
}
export default ptBookingsApi;
