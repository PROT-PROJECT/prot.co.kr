import axiosInstance from "@/lib/util/axiosInstance";

// 상담신청 (05)
const consultationsApi = {
    // 날짜 칸과 시간 버튼. 시간 새로고침도 다시 부른다
    availableTimes(params = {}, config = {}) {
        return axiosInstance.get("/api/consultations/available-times", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/consultations", params, config);
    },
}
export default consultationsApi;
