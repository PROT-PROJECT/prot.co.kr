import axiosInstance from "@/lib/util/axiosInstance";

const trainerUsersApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer-users", params, config);
    },
}
export default trainerUsersApi;
