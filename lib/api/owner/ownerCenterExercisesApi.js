import axiosInstance from "@/lib/util/axiosInstance";

const ownerCenterExercisesApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/center-exercises", params, config);
    },

    destroy(params = {}, config = {}) {
        return axiosInstance.delete("/api/owner/center-exercises", {...config, params: params});
    },
};
export default ownerCenterExercisesApi;
