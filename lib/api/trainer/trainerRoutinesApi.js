import axiosInstance from "@/lib/util/axiosInstance";

const trainerRoutinesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/routines", {...config, params: params});
    },

    show(routineId, config = {}) {
        return axiosInstance.get(`/api/trainer/routines/${routineId}`, config);
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/routines", params, config);
    },

    update(routineId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/routines/${routineId}`, params, config);
    },
}
export default trainerRoutinesApi;
