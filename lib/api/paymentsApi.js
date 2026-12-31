import axiosInstance from "@/lib/util/axiosInstance";

const paymentsApi = {
    // 내 결제·환불 내역. 판매한 지점의 연락처와 해지·환불 진행 상태를 함께 준다. 최근 결제부터
    mine(config = {}) {
        return axiosInstance.get("/api/my-payments", config);
    },
}
export default paymentsApi;
