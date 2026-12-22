import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 이번달 PT 현황 (10)
const trainerSettlementApi = {
    // 이번달 PT 수(lesson_count), 결제 건수, 정산 금액. 지금 센터가 없으면 모두 0
    show(config = {}) {
        return axiosInstance.get("/api/trainer/settlement", config);
    },
}
export default trainerSettlementApi;
