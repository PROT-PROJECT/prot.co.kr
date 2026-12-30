import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 코드로 트레이너 등록 (06)
const trainerUsersApi = {
    // 등록 전에 코드 주인 확인 (kind: TRAINER, CENTER)
    lookup(trainerCode, config = {}) {
        return axiosInstance.get("/api/trainer-users/lookup", {...config, params: {trainer_code: trainerCode}});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer-users", params, config);
    },
}
export default trainerUsersApi;
