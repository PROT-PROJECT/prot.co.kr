import axiosInstance from "@/lib/util/axiosInstance";

// 상담신청 (05)
const consultationsApi = {
    // 날짜 칸과 시간 버튼. 시간 새로고침도 다시 부른다
    availableTimes(params = {}, config = {}) {
        return axiosInstance.get("/api/consultations/available-times", {...config, params: params});
    },

    // 신청 내역 (지금 센터, 최근에 신청한 것부터)
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/consultations", {...config, params: params});
    },

    show(id, config = {}) {
        return axiosInstance.get("/api/consultations/" + id, config);
    },

    // 대기 중인 내 상담 취소
    cancel(id, config = {}) {
        return axiosInstance.patch("/api/consultations/" + id + "/cancel", {}, config);
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/consultations", params, config);
    },
}
export default consultationsApi;
