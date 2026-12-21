import axiosInstance from "@/lib/util/axiosInstance";

const ownerCenterTrainersApi = {
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-trainers/summary", {...config, params: params});
    },

    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-trainers", {...config, params: params});
    },

    update(centerTrainerId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/center-trainers/${centerTrainerId}`, params, config);
    },

    destroy(centerTrainerId, params = {}, config = {}) {
        return axiosInstance.delete(`/api/owner/center-trainers/${centerTrainerId}`, {...config, params: params});
    },

    users(centerTrainerId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}/users`, {...config, params: params});
    },

    user(centerTrainerId, centerUserId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}/users/${centerUserId}`, {...config, params: params});
    },

    userLessons(centerTrainerId, centerUserId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}/users/${centerUserId}/lessons`, {...config, params: params});
    },

    userRoutines(centerTrainerId, centerUserId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}/users/${centerUserId}/routines`, {...config, params: params});
    },
}
export default ownerCenterTrainersApi;
