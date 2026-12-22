import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너앱 홈 요약 카드 가운데 다른 묶음 API 에 없는 값 (03)
const trainerHomeApi = {
    // 문의 카드의 읽지 않은 대화 수 (unread_conversation_count). 지금 센터가 없으면 0
    index(config = {}) {
        return axiosInstance.get("/api/trainer/home", config);
    },
}
export default trainerHomeApi;
