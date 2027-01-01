import axiosInstance from "@/lib/util/axiosInstance";

// 회원의 휴회 (개발 수정 요청서 31~33쪽)
const membershipPausesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/membership-pauses", {...config, params: params});
    },

    preview(params = {}, config = {}) {
        return axiosInstance.get("/api/membership-pauses/preview", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/membership-pauses", params, config);
    },

    // 거절 문구는 부르는 화면이 띄운다
    release(pauseId, config = {}) {
        return axiosInstance.post(`/api/membership-pauses/${pauseId}/release`, {}, {skipAlert: true, ...config});
    },
};
export default membershipPausesApi;
