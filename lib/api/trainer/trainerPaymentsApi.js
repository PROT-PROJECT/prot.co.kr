import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 이번달 PT 현황의 결제 내역 (10)
const trainerPaymentsApi = {
    // 지금 센터에서 내가 담당인 이번달 결제 (환불한 결제 포함, 최근 결제순). 한 달 범위라 페이지 없이 모두 온다. 지금 센터가 없으면 빈 목록
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/payments", {...config, params: params});
    },
}
export default trainerPaymentsApi;
