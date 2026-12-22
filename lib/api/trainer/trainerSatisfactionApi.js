import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 회원 만족도 (06). 만족한 회원 수와 회원 만족도 화면을 마지막으로 연 뒤 들어온 좋아요 수(마이 "신규 N")
const trainerSatisfactionApi = {
    show(config = {}) {
        return axiosInstance.get("/api/trainer/satisfaction", config);
    },

    // 회원 만족도 화면을 열었다. 지금까지 들어온 좋아요는 신규로 세지 않는다
    check(config = {}) {
        return axiosInstance.patch("/api/trainer/satisfaction/check", {}, config);
    },
}
export default trainerSatisfactionApi;
