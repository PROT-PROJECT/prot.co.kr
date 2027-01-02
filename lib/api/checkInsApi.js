import axiosInstance from "@/lib/util/axiosInstance";

// 체크인 화면과 입장 (04). 퇴장은 회원이 운동을 끝낸 시각으로 서버가 남기고, 운동을 끝내지 않은 출석은 입장 6시간 뒤 서버가 자동 퇴장으로 남긴다
const checkInsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/check-ins", {...config, params: params});
    },

    reward(config = {}) {
        return axiosInstance.get("/api/check-ins/reward", config);
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/check-ins", params, config);
    },
}
export default checkInsApi;
