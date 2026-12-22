import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 코드로 트레이너 등록 (06)
const trainerUsersApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer-users", params, config);
    },
}
export default trainerUsersApi;
