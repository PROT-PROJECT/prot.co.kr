import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너가 받은 PT 예약 신청 (07). 지금 센터가 없으면 서버가 거절한다
const trainerPtBookingsApi = {
    // 받은 신청 목록 (is_responded: 0 응답 대기 | 1 응답 완료, page, per_page)
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/pt-bookings", {...config, params: params});
    },

    // 신청 한 건 (수업 예약 승인 화면). 내 신청이면 다른 센터 신청도 받고, 지금 센터 신청인지(is_current_center)를 같이 준다
    show(id, config = {}) {
        return axiosInstance.get("/api/trainer/pt-bookings/" + id, config);
    },
    // 수락. 수업이 생긴다
    accept(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/pt-bookings/" + id + "/accept", params, config);
    },

    // 반려
    reject(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/pt-bookings/" + id + "/reject", params, config);
    },
}
export default trainerPtBookingsApi;
