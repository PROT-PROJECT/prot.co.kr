import axiosInstance from "@/lib/util/axiosInstance";

const trainerUsersApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/users", {...config, params: params});
    },

    show(centerUserId, config = {}) {
        return axiosInstance.get(`/api/trainer/users/${centerUserId}`, config);
    },

    updateCoachingMemo(centerUserId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/users/${centerUserId}/coaching-memo`, params, config);
    },
}
export default trainerUsersApi;
