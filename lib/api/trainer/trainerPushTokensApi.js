import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 기기 푸시 토큰 (15). 지우기는 로그아웃 직전에 부른다
const trainerPushTokensApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/push-tokens", params, config);
    },

    destroy(params = {}, config = {}) {
        return axiosInstance.delete("/api/trainer/push-tokens", {...config, params: params});
    },
}
export default trainerPushTokensApi;
